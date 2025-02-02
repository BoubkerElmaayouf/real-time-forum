export function renderRegister() {
  let register = `
  <section id="register" class="register_sec">
   <div class="login_container">
      <div class="loging_holder">
          <form id="registerForm" class="form_container">
            <div class="logo_container">
              <img src="../static/img/logo01.svg" alt="">
            </div>
            <div class="title_container">
              <p class="title">Create your Account</p>
              <span class="subtitle">Get started with our app, just create an account and enjoy the experience.</span>
              <p id="register_errors"></p>
            </div>
            <div class="input_container">
              <input placeholder="name@mail.com" title="Input title" name="email" type="text" class="input_field" id="email_field">
            </div>

            <div class="input_ghathring">
            <div class="input_container">
              <input placeholder="Nickname" title="Input title" name="nickname" type="text" class="input_field" id="nickname_field">
            </div>
            <div class="input_container">
            <input placeholder="Your first name" title="Input title" name="firstname" type="text" class="input_field" id="first_field">
            </div>
            </div>

              <div class="input_container">
              <input placeholder="Your last name" title="Input title" name="lastname" type="text" class="input_field" id="last_field">
            </div>

              <div class="input_ghathring">
            <div class="input_container">
              <select class="input_field" name="gender" id="gender_field">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
              </select>
            </div>
            <div class="input_container">
              <input placeholder="Age" title="Input title" name="age" type="text" class="input_field" id="age_field">
            </div>
            </div>
            <div class="input_container">
              <input placeholder="Password" title="Input title" name="password" type="password" class="input_field" id="password_field">
            </div>
            <div class="input_container">
              <input placeholder="Confirm Password" title="Input title" name="confirm_password" type="password" class="input_field" id="confirm_password_field">
            </div>
            <button title="Sign In" type="submit" class="sign-in_btn">
              <span>Sign up</span>
            </button>
          
          </form>
      </div>
  </div>
  </section>
  `;

  const main = document.getElementById("main")

  if (main) {
    main.innerHTML = register;
    attachFormListener(); // Attach the form listener after rendering the form
  } else {
    console.log("There is no register section");
  }
}

// Function to attach the form listener
function attachFormListener() {
  const registerForm = document.getElementById("registerForm");

  if (registerForm) {
    registerForm.addEventListener("submit", handleRegisterSubmit);
  }
}

// Function to handle form submission
function handleRegisterSubmit(event) {
  event.preventDefault(); // Prevent the default form submission

  // Collect form data
  const formData = {
    email: document.getElementById("email_field").value,
    nickname: document.getElementById("nickname_field").value,
    firstname: document.getElementById("first_field").value,
    lastname: document.getElementById("last_field").value,
    gender: document.getElementById("gender_field").value,
    age: Number(document.getElementById("age_field").value),
    password: document.getElementById("password_field").value,
    confirm_password: document.getElementById("confirm_password_field").value,
  };

  console.log(JSON.stringify(formData))

  // Validate form data (optional)
  if (formData.password !== formData.confirm_password) {
    const register_errors = document.getElementById("register_errors")
    register_errors.textContent = "Passwords do not match"
      return;
  }

  // Send form data via AJAX
  sendRegisterRequest(formData);
}

// Function to send the registration request
function sendRegisterRequest(formData) {
  fetch("/api/register", {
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
        window.location.hash = "/login";
      } else {
        // alert("Registration failed: " + data.message);
        const register_errors = document.getElementById("register_errors")
        register_errors.textContent = data.message
      }
    })
    .catch((error) => {
      console.error("Error:", error);
      alert("An error occurred. Please try again.");
    });
}