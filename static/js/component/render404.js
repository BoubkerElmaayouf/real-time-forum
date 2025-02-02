export function render404() {
    let errorPage = `
    <section id="error404">
                <div class="error_container">
                    <h1>404 this page is not found!!</h1>
                </div>
    </section>
    `
    const main = document.getElementById("main")
    if (main) {
      main.innerHTML = errorPage
    }else { 
        console.log("there is not login section");
    }
}