export function renderNavbar() {
    let Navbar = `
       <!-- <a  href="/#"><img  src="../static/img/logo01.svg" alt=""></a>  -->
            <a class="logo" href="/#"><img  src="../static/img/logo.svg" alt=""></a> 
            <div id="access" class="access">
                <div class="gathrer">
                    <div class="notif_messages">
                            <div class="gather">
                                <a href="#/" id="home-btn" class="icon-btn" style="cursor: pointer;"><i class="fa-solid fa-house"></i></a>
                            </div>
                    </div>
                </div>
                <div class="profile">
                <div id="pf" class="pf">
                    <div class="img-border">
                            <img class="avatar-img" src="../static/img/avatar.svg" alt="avatar">
                    </div>
                        <p id="username" class="username"></p>
                </div>

                    <div class="dropdown">
                        <button id="btn-dropdown" class="transparent_btn">
                             <i class="fa-solid fa-caret-down"></i>
                        </button>
                        <div class="dropdown-content">
                            <a class="sidebar-link" href="/logout" id="btn-logout-dropdown">
                                <i class="fa-solid fa-power-off"></i> 
                                <span>Logout</span>
                            </a>
                            <a href="#/report" class="sidebar-link" id="bug-btn"  class="bug-btn">
                                <i class="fa-solid fa-bug"></i> 
                                <span>Report a Bug</span>
                            </a>
                        </div>
                    </div>
                </div>
                <button class="mobile-toggle" id="sidebarToggle">
                    <i class="fa-solid fa-bars"></i>
                </button>
                </div> 
            </div>
    `
    const navbar_sec = document.getElementById("nav-bar")
    if (navbar_sec) {
        navbar_sec.innerHTML = Navbar
        fetch("/api/profile")
        .then(Response => {
            if (!Response.ok) {
                throw new console.error("error fetching data");
                
            }
            return Response.json()
        })
        .then(data => {
            document.getElementById("username").textContent =`${data.nickname}` || "N/A"
        })
        .catch(error => {
            console.error("error fetching data", error)
        })

    }else {
        console.log("there is no navbar!!")
    }
}


export function renderNavBar01() {
    let navbar = `
        <a class="logo" href="/"><img  src="../static/img/logo.svg" alt=""></a>
        <div id="access" class="access"> 
            <a id="redirector" href="#/register"> Register </a>
        </div>
    `
    const navbar_sec = document.getElementById("nav-bar")
    if (navbar_sec) {
        navbar_sec.innerHTML = navbar
    }else {
        console.log("there is no navbar!!")
    }
}