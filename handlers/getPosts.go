package handlers

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"time"

	"real_time_forum/database"
	"real_time_forum/models"
)

func GetPosts(w http.ResponseWriter, r *http.Request) {
	// Extract the offset query parameter from the URL
	offsetStr := r.URL.Query().Get("offset")
	offset := 0 // Default offset if not provided or invalid

	// Convert the offset to an integer
	if offsetStr != "" {
		var err error
		offset, err = strconv.Atoi(offsetStr)
		if err != nil || offset < 0 {
			http.Error(w, "Invalid offset parameter", http.StatusBadRequest)
			return
		}
	}

	// Fixed limit of 5 posts per request
	limit := 10

	// Query the database to get all posts

	query := `
SELECT 
    p.post_id, 
    u.username, 
    p.title, 
    p.content, 
    p.categories, 
    p.created_at 
FROM 
    Posts p
JOIN 
    Users u 
ON 
    p.user_id = u.user_id
ORDER BY 
    p.created_at DESC
	LIMIT ? OFFSET ?;

`
	rows, err := database.DB.Query(query, limit, offset)
	if err != nil {
		log.Fatal(err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var Posts []models.Post

	// Iterate over the rows and scan each post into the Post struct
	for rows.Next() {
		var Post models.Post
		var categories string // Temporary variable to store categories as a string
		err := rows.Scan(&Post.ID, &Post.Author, &Post.Title, &Post.Content, &categories, &Post.Creation)
		if err != nil {
			log.Fatal(err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		database.DB.QueryRow("SELECT COUNT(*) FROM Reactions WHERE reaction_type = ? AND post_id = ?", "LIKE", Post.ID).Scan(&Post.Likes)

		database.DB.QueryRow("SELECT COUNT(*) FROM Reactions WHERE reaction_type = ? AND post_id = ?", "DISLIKE", Post.ID).Scan(&Post.Dislikes)

		// Convert categories from string to []string
		Post.Categories, _ = stringToSlice(categories)

		// Fetch comments for the current post
		comments, err := getCommentsForPost(Post.ID)
		if err != nil {
			log.Fatal(err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
		Post.Comments = comments

		// Calculate time ago for the post
		Post.TimeAgo_com = timeAgo(Post.Creation)

		Posts = append(Posts, Post)
	}

	// Check for any errors encountered during iteration
	if err = rows.Err(); err != nil {
		log.Fatal(err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// Set the Content-Type header to application/json
	w.Header().Set("Content-Type", "application/json")

	// Encode the Posts slice to JSON and write it to the response
	if err := json.NewEncoder(w).Encode(Posts); err != nil {
		log.Fatal(err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
}

// Helper function to fetch comments for a specific post
func getCommentsForPost(postID int) ([]models.Comment, error) {
	query := `
	SELECT 
		c.post_id, 
		c.comment_content, 
		c.comment_date, 
		u.username 
	FROM 
		Comment c
	JOIN 
		Users u 
	ON 
		c.user_id = u.user_id
	WHERE 
		c.post_id = ?
	ORDER BY 
		c.comment_date DESC;
	`

	rows, err := database.DB.Query(query, postID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var comments []models.Comment

	for rows.Next() {
		var comment models.Comment
		err := rows.Scan(&comment.ID, &comment.Content, &comment.Creation, &comment.Author)
		if err != nil {
			return nil, err
		}

		// Calculate time ago for the comment
		comment.TimeAgo_com = timeAgo(comment.Creation)

		comments = append(comments, comment)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return comments, nil
}

func stringToSlice(s string) ([]string, error) {
	var result []string
	err := json.Unmarshal([]byte(s), &result)
	if err != nil {
		return nil, err
	}
	return result, nil
}

// Helper function to calculate "time ago" from a given time
func timeAgo(t time.Time) string {
	duration := time.Since(t)
	switch {
	case duration < time.Minute:
		return "Just now"
	case duration < time.Hour:
		return fmt.Sprintf("%d minutes ago", int(duration.Minutes()))
	case duration < 24*time.Hour:
		return fmt.Sprintf("%d hours ago", int(duration.Hours()))
	default:
		return fmt.Sprintf("%d days ago", int(duration.Hours()/24))
	}
}
