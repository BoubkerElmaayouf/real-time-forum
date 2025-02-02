package database

import "database/sql"

var DB *sql.DB

func InitDB() error {
	var err error
	DB, err = sql.Open("sqlite3", "./realtimeforum.db")
	return err
}
