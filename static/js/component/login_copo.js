export function renderLogin() {
    let Login = `
     <section id="login_sec" class="login_sec">
                <div class="login_container">
                <div class="loging_holder">
                    <form id="Login-form" class="form_container">
                      <div class="logo_container">
                        <img src="../static/img/logo01.svg" alt="">
                      </div>
                      <div class="title_container">
                        <p class="title">Login to your Account</p>
                        <span class="subtitle">Get started with our app, just create an account and enjoy the experience.</span>
                        <p id="login_error"></p>
                      </div>
                      <div class="input_container">
                        <label class="input_label" for="email_field">Email or Username</label>
                        <input placeholder="name@mail.com" title="Inpit title" name="email" type="text" class="input_field" id="email_field">
                      </div>
                      <div class="input_container">
                        <label class="input_label" for="password_field">Password</label>
                        <input placeholder="Password" title="Inpit title" name="password" type="password" class="input_field" id="password_field">
                      </div>
                      <button title="Sign In" type="submit" class="sign-in_btn">
                        <span>Sign In</span>
                      </button>
                    </form>
                </div>
            </div>
        </section>
    `
    const main = document.getElementById("main")
    if (main) {
      main.innerHTML = Login
      attachFormListener()
    }else {
        console.log("there is no login section");
    }
}

// Function to attach the form listener
function attachFormListener() {
  const LoginForm = document.getElementById("Login-form");

  if (LoginForm) {
    LoginForm.addEventListener("submit", handleLoginSubmit);
  }
}

function handleLoginSubmit(event) {
  event.preventDefault(); // Prevent the default form submission

  // Collect form data
  const formData = {
    nickname: document.getElementById("email_field").value,
    password: document.getElementById("password_field").value
  };

  console.log(JSON.stringify(formData))

  // Send form data via AJAX
  sendLoginRequest(formData);
}

function sendLoginRequest(formData) {
  fetch("/api/Login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  })

    .then((response) =>  {
      console.log(response)
      return response.json() })
    .then((data) => {
      if (data.success) {
        console.log("Registration successful!");
        // Redirect or update the UI
        window.location.hash = "/"; // Example: Redirect to login
      } else {
        // alert("Login failed: " + data.message);
        const login_error = document.getElementById("login_error")
        login_error.textContent = "Login failed: " + data.message
      }
    })
    .catch((error) => {
      console.error("Error:", error);
      
      alert("An error occurred. Please try again.");
    });
}