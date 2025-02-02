export function renderProfile() {
    let Profile = `
                <section id="profile-section" class="profile-section">
            <div class="profile_container">
                    <div class="profile_content">
                        <div class="profile_info">
                            <a class="border">
                                <img src="../static/img/avatar.svg" alt="">
                            </a> 
                            <div class="gather02">
                                <p class="profile_username">belmaayo</p>
                                <button class="copy_btn"><i class="fa-regular fa-copy"></i></button>
                            </div>
                        </div>
                    </div>
                    <div class="user_information">
                        <button class="show-info">
                            <i class="fa-solid fa-caret-down"></i> show info
                        </button>
                     <div class="info_block" style="display: none;">
                    <p>email: <span id="profile-email">Loading...</span></p>
                    <p>gender: <span id="profile-gender">Loading...</span></p>
                    <p>fullname: <span id="profile-fullname">Loading...</span></p>
                    <p>account creation at: <span id="profile-created-at">Loading...</span></p>
                </div>
                    </div>
                </div>
            </section>
            `

    const main = document.getElementById("main")
    if (main) {
        main.innerHTML  = Profile
        fetch("/api/profile")
        .then(response=> {
            console.log(response)
            if (!response.ok) {
                throw new Error("failed to fetch profile data!!")
            }
            return response.json()
        })
        .then(data => {
            document.querySelector(".profile_username").textContent = data.nickname || "N/A";
            document.getElementById("profile-email").textContent = data.email || "N/A";
            document.getElementById("profile-gender").textContent = data.gender || "N/A";
            document.getElementById("profile-fullname").textContent = `${data.firstname} ${data.lastname}` || "N/A";
            // document.getElementById("profile-created-at").textContent = `${data.created_at}`
        })
        .catch(error => {
            console.error("error fetching profile data:", error)
        })
    }else {
        console.log("there is no Profile section!!")
    }

    // copy button
    document.querySelector('.copy_btn').addEventListener('click', function () {
        const username = document.querySelector('.profile_username').textContent
        navigator.clipboard.writeText(username)
    });

    // hide and show button:
    document.querySelector('.show-info').addEventListener('click', function () {
        const infoBlock = document.querySelector('.info_block');
        const button = this;
        const icon = button.querySelector('i');

        if (infoBlock.style.display === 'none') {
            infoBlock.style.display = 'block';
            button.textContent = ' hide info '
            icon.classList.remove('fa-caret-down');
            icon.classList.add('fa-caret-up');
            button.prepend(icon)
        } else {
            infoBlock.style.display = 'none';
            button.textContent = ' show info ';
            icon.classList.remove('fa-caret-up');
            icon.classList.add('fa-caret-down');
            button.prepend(icon)
        }
    });

}