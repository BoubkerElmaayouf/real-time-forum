package models

import "time"

type User struct {
	Email     string `json:"email"`
    Nickname  string `json:"nickname"`
    Firstname string `json:"firstname"`
    Lastname  string `json:"lastname"`
    Age       int    `json:"age"`
    Gender    string `json:"gender"`
    CreatedAt string `json:"created_at"`
	Password        string `json:"password"`
	ConfirmPassword string `json:"confirm_password"`
}

type Post struct {
	ID         int
	Title      string   `json:"title"`
	Content    string   `json:"post_body"`
	Categories []string `json:"categories"`
	Author     string
	Comments    []Comment
	Creation    time.Time
	TimeAgo_com string
	Likes            int   `json:"likes"`
	Dislikes         int	`json:"dislikes"`
}

type Comment struct {
	ID          int       `json:"post_id"`
	Content     string    `json:"comment_content"`
	Author      string    `json:"author"`
	Creation    time.Time `json:"created_at"`
	TimeAgo_com string
	Likes       int
	Dislikes    int
}

type Report struct {
	Email   string `json:"report_email"`
	Title   string `json:"report_title"`
	Content string `json:"report_content"`
}
