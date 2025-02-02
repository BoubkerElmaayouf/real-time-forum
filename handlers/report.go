package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"real_time_forum/models"
)

func ReportHandler(w http.ResponseWriter, r *http.Request) {
	// Handle POST requests
	if r.Method == http.MethodPost {
		var report models.Report

		// Decode the JSON body into the Report struct
		if err := json.NewDecoder(r.Body).Decode(&report); err != nil {
			http.Error(w, "Invalid JSON payload", http.StatusBadRequest)
			return
		}

		// Validate that all required fields are present
		if report.Email == "" || report.Title == "" || report.Content == "" {
			http.Error(w, "Missing required fields", http.StatusBadRequest)
			return
		}

		// Telegram bot token and chat ID
		botToken := "7239461576:AAEPLw-vzHgPJtcN--EYMa9j5VNEe03uqxI"
		chatID := "1518093759"

		// Format the message
		text := fmt.Sprintf("Email: %s\nTitle: %s\nMessage: %s", report.Email, report.Title, report.Content)

		// Send the message to Telegram
		apiURL := fmt.Sprintf("https://api.telegram.org/bot%s/sendMessage", botToken)
		data := url.Values{}
		data.Set("chat_id", chatID)
		data.Set("text", text)

		resp, err := http.PostForm(apiURL, data)
		if err != nil {
			http.Error(w, "Failed to send message to Telegram", http.StatusInternalServerError)
			return
		}
		defer resp.Body.Close()

		// Check the response status from Telegram API
		if resp.StatusCode != http.StatusOK {
			http.Error(w, "Failed to send message to Telegram", http.StatusInternalServerError)
			return
		}

		// Send a success response to the client
		w.WriteHeader(http.StatusOK)
	} else {
		// Handle non-POST requests
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}