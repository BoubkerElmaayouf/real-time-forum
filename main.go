package main

import (
	// "encoding/json"

	"html/template"
	"log"
	"net/http"

	"real_time_forum/database"
	"real_time_forum/handlers"

	_ "github.com/mattn/go-sqlite3"

	// "sync"

	"github.com/gorilla/mux"
	// "github.com/gorilla/websocket"
)

var Tpl *template.Template

func main() {
	database.InitDB()
	// Initialize the router
	r := mux.NewRouter()

	// Serve static files
	r.PathPrefix("/static/").Handler(http.StripPrefix("/static/", http.FileServer(http.Dir("static"))))

	// Routes
	r.HandleFunc("/", handlers.ForumHandler)

	r.HandleFunc("/api/register", handlers.RegisterHandler)
	r.HandleFunc("/api/Login", handlers.LoginHandler)
	r.HandleFunc("/api/check-auth", handlers.CheckAuthHandler)
	r.HandleFunc("/api/newPost", handlers.NewPostHandler)
	r.HandleFunc("/api/getPost", handlers.GetPosts)
	r.HandleFunc("/api/CreateComment", handlers.CommentCreationHandler)
	r.HandleFunc("/api/report", handlers.ReportHandler)
	r.HandleFunc("/api/profile", handlers.GetProfile)
	r.HandleFunc("/logout", handlers.LogoutHandler)
	r.HandleFunc("/api/reaction", handlers.ReactionHandler)
	r.HandleFunc("/api/Users", handlers.GetUsers)
	r.HandleFunc("/ws", handlers.WsHandler)
	r.HandleFunc("/api/messages", handlers.Getmessages)
	r.NotFoundHandler = http.HandlerFunc(handlers.ForumHandler)





	// Start the server
	log.Println("Server is running on http://localhost:8080/")
	log.Fatal(http.ListenAndServe("0.0.0.0:8080", r))
}
