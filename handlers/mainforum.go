package handlers

import (
	"html/template"
	"net/http"
)

var Tpl *template.Template

func init() {
	Tpl = template.Must(template.ParseGlob("templates/*.html"))
}

func ForumHandler(w http.ResponseWriter, r *http.Request) {
	if err := Tpl.ExecuteTemplate(w, "index.html", nil); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
}
