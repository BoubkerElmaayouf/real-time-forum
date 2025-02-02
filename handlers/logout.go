package handlers

import (
	"net/http"
)

func LogoutHandler(w http.ResponseWriter, r *http.Request) {
	// Get the session
	session, err := store.Get(r, "user-session")
	if err != nil {
		http.Error(w, "Error retrieving session", http.StatusInternalServerError)
		return
	}

	// Clear the session data
	session.Options.MaxAge = -1 // This will delete the session

	// Save the session
	err = session.Save(r, w)
	if err != nil {
		http.Error(w, "Error saving session", http.StatusInternalServerError)
		return
	}

	// Redirect the user to the login page or home page
	http.Redirect(w, r, "/", http.StatusSeeOther)
}
