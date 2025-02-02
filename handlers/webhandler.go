package handlers

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"sync"

	"real_time_forum/database"

	"github.com/gorilla/websocket"
)

// NC is the global ConnectionMap instance.
var NC *ConnectionMap

// init initializes the global NC (ConnectionMap) instance.
func init() {
	NC = NewConnectionMap()
}

type ConnectionMap struct {
	connections map[int][]*websocket.Conn // Store a slice of connections per user ID
	mu          sync.Mutex
}

// NewConnectionMap initializes a new ConnectionMap.
func NewConnectionMap() *ConnectionMap {
	return &ConnectionMap{
		connections: make(map[int][]*websocket.Conn),
	}
}

// Upgrader is used to upgrade HTTP connections to WebSocket connections
var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		// Allow all connections by default (for development)
		return true
	},
}

// AddConnection adds a WebSocket connection for a user ID.
func (NC *ConnectionMap) AddConnection(userID int, conn *websocket.Conn) {
	NC.mu.Lock()
	defer NC.mu.Unlock()
	NC.connections[userID] = append(NC.connections[userID], conn)
	fmt.Printf("Connection added for user ID %d\n", userID)
}

// RemoveConnection removes a specific WebSocket connection for a user ID.
func (NC *ConnectionMap) RemoveConnection(userID int, conn *websocket.Conn) {
	NC.mu.Lock()
	defer NC.mu.Unlock()
	if connections, exists := NC.connections[userID]; exists {
		for i, c := range connections {
			if c == conn {
				// Remove the connection from the slice
				NC.connections[userID] = append(connections[:i], connections[i+1:]...)
				fmt.Printf("Connection removed for user ID %d\n", userID)
				break
			}
		}
		// If no connections remain for the user, delete the entry
		if len(NC.connections[userID]) == 0 {
			delete(NC.connections, userID)
		}
	}
}

// GetConnections retrieves all WebSocket connections for a user ID.
func (NC *ConnectionMap) GetConnections(userID int) ([]*websocket.Conn, bool) {
	NC.mu.Lock()
	defer NC.mu.Unlock()
	conns, exists := NC.connections[userID]
	return conns, exists
}

// BroadcastMessage sends a message to all connections for a user ID.
func (NC *ConnectionMap) BroadcastMessage(userID int, message []byte , messagetype int) error {
	NC.mu.Lock()
	defer NC.mu.Unlock()
	if connections, exists := NC.connections[userID]; exists {
		for _, conn := range connections {
			if err := conn.WriteMessage(messagetype, message); err != nil {
				fmt.Printf("Error sending message to user ID %d: %v\n", userID, err)
				return err
			}
		}
	}
	return nil
}

// WsHandler handles WebSocket requests and adds the connection to the ConnectionMap.
func WsHandler(w http.ResponseWriter, r *http.Request) {
	session, err := store.Get(r, "user-session")
	if err != nil {
		http.Error(w, "Session error", http.StatusInternalServerError)
		return
	}

	// Check if the user is logged in
	reqUserID, ok := session.Values["user_id"].(int)
	if !ok || reqUserID == 0 {
		http.Error(w, "Unauthorized: User not logged in", http.StatusUnauthorized)
		return
	}
	username, ok := session.Values["username"].(string)
	if !ok || username == "" {
		http.Error(w, "Unauthorized: User not logged in", http.StatusUnauthorized)
		return
	}

	// Upgrade the HTTP connection to a WebSocket connection
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("Upgrade error:", err)
		return
	}
	defer conn.Close()

	// Add the WebSocket connection to the ConnectionMap
	NC.AddConnection(reqUserID, conn)

	// Listen for messages
	for {
		messageType, message, err := conn.ReadMessage()
		if err != nil {
			log.Println("Read error:", err)
			break
		}

		// Unmarshal the JSON message
		var msg struct {
			TO      int    `json:"To"`
			Sender  string `json:"Sender"`
			Content string `json:"content"`
		}

		var exists bool

		if err := json.Unmarshal(message, &msg); err != nil {
			log.Println("JSON unmarshal error:", err)
			continue
		}

		// Check if the recipient exists in the database
		err = database.DB.QueryRow(`
			SELECT EXISTS(
				SELECT 1
				FROM Users
				WHERE user_id = ?
			);`, msg.TO).Scan(&exists)
		if err != nil {
			log.Printf("Database error: %v", err)
			http.Error(w, "Database error", http.StatusInternalServerError)
			return
		}

		// Insert the message into the database
		_, err = database.DB.Exec(`
			INSERT INTO Messages (sender_id, receiver_id, content)
			VALUES (?, ?, ?);
		`, reqUserID, msg.TO, msg.Content)
		if err != nil {
			log.Printf("Database error: %v", err)
			http.Error(w, "Database error", http.StatusInternalServerError)
			return
		}
		var receiver = msg.TO

		// Prepare the message to send to the recipient
		msg.TO = reqUserID
		msg.Sender = username

		message, err = json.Marshal(msg)
		if err != nil {
			log.Println("JSON marshal error:", err)
			continue
		}

		// Broadcast the message to all connections of the recipient
		if err := NC.BroadcastMessage(receiver, message , messageType); err != nil {
			log.Println("Broadcast error:", err)
			break
		}
	}

	// Remove the connection from the ConnectionMap when the client disconnects
	NC.RemoveConnection(reqUserID, conn)
	fmt.Println("Client disconnected")
}