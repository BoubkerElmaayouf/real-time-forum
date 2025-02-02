import {
  attachFormListener,
  renderPost,
  truncateText,
} from "./component/post_sec-copo.js";
import { renderSideBar, sidebar } from "./component/sidebar_copo.js";
import { renderChat } from "./component/chat-copo.js";
import { renderLogin } from "./component/login_copo.js";
import { renderNavbar, renderNavBar01 } from "./component/navbar_copo.js";
import { renderProfile } from "./component/profile_copo.js";
import { renderReport } from "./component/report_copo.js";
import { newPostForm } from "./new_post.js";
import { renderRegister } from "./component/register_copo.js";
import { render404 } from "./component/render404.js";
import { autho_check } from "./autho.js";
import { formatTime } from "./component/chat-copo.js";
import { popupNotification } from "./new_post.js";

export let socket 

const locationHandler = async () => {
  const side_bar_main = document.querySelector(".side_bar_main");
  const chat_box_main = document.querySelector(".chat_box_main");
  const nav_bar = document.getElementById("nav-bar");
  // get the url path, replace hash with empty string
  let path = window.location.pathname  
  console.log(path)
  var location = window.location.hash.replace("#", "");
  if (path !== "/") location = '404'
  const IsAuthorized = await autho_check();
  // if the path length is 0, set it to primary page route
  if (location.length == 0) {
    location = "/";
  }
  switch (location) {
    case "/":
      if (IsAuthorized) {
        renderNavbar();
        renderSideBar();
        sidebar();
        newPostForm();
        renderPost();

        initializeWebSocket()
        attachFormListener();
      } else {
        window.location.hash = "/login"; // Example: Redirect to login
      }
      //checklogin and if logged in do this
      // if not logged in render change hash to login
      break;
    case "/login":
      if (IsAuthorized) {
        window.location.hash = "/"; // Example: Redirect to login
      } else {
        side_bar_main.innerHTML = "";
        chat_box_main.innerHTML = "";
        renderNavBar01();
        renderLogin();
      }
      break;
    case "/register":
      if (IsAuthorized) {
        window.location.hash = "/"; // Example: Redirect to login
      } else {
        chat_box_main.innerHTML = "";
        side_bar_main.innerHTML = "";
        renderNavBar01();
        const redirector = document.getElementById("redirector");
        redirector.textContent = "Login";
        redirector.hash = "/login";
        renderRegister();
      }

      // render
      break;
    case "/profile":
      if (IsAuthorized) {
        renderNavbar();
        renderSideBar();
        sidebar();
        renderProfile();
        initializeWebSocket()
      } else {
        window.location.hash = "/login"; // Example: Redirect to login
      }

      break;
    case "/report":
      if (IsAuthorized) {
        renderNavbar();
        renderSideBar();
        sidebar();
        renderReport();
        initializeWebSocket()

      } else {
        window.location.hash = "/login"; // Example: Redirect to login
      }

      break;
    default:
      side_bar_main.innerHTML=""
      renderNavbar();
      render404();
      initializeWebSocket()
      break;
  }
};
window.addEventListener("hashchange", locationHandler);
locationHandler();

// *** redirector **** //
document.addEventListener("click", (e) => {
  // e.preventDefault()
  const go_profile = document.querySelector(".avatar-img");
  const dropdown = document.querySelector(".fa-caret-down");
  const dropdownContent = document.querySelector(".dropdown-content");
  const btnLogout = document.getElementById("btn-logout-dropdown");
  // const home_btn = document.querySelector(".fa-house")
  if (e.target == go_profile) {
    window.location.hash = "/profile";
  } else if (e.target == dropdown) {
    dropdownContent.style.display =
      dropdownContent.style.display === "block" ? "none" : "block";
  } else if (e.target == btnLogout) {
    btnLogout.location.hash = "/logout";
  } else {
    return;
  }
});

// // ****** see more and see less in the post body && comment **** //
const postBodies = document.querySelectorAll(".post-body p");
const commentBodies = document.querySelectorAll(".comment-body");

truncateText(postBodies, 20);
truncateText(commentBodies, 20);

 function  initializeWebSocket() {
    if (socket && socket.readyState === WebSocket.OPEN) {
        console.log('WebSocket is already connected.');
        return;
    }

    // Initialize the WebSocket connection
     socket =  new WebSocket('/ws');
    // Handle connection open
    socket.onopen = () => {
        console.log('WebSocket connection established');
    };

    // Handle incoming messages
    socket.onmessage = (event) => {

        const message = JSON.parse(event.data);
        renderSideBar()

        handleRealTimeMessage(message); // Handle the message (e.g., append to chat)
    };

    // Handle connection close
    socket.onclose = () => {
        console.log('WebSocket connection closed');
        // Optionally, attempt to reconnect
        // setTimeout(() => initializeWebSocket(userId), 5000); // Reconnect after 5 seconds
    };

    // Handle errors
    socket.onerror = (error) => {
        console.error('WebSocket error:', error);
    };
}

function handleRealTimeMessage(message) {

  const chatBody = document.getElementById("chatBody"); 
  
  
  const chatContainer = document.querySelector(".chat-container")
  if (!chatContainer) {
    popupNotification(`You have a new message from ${message.Sender}.`)
    return 
  }
  const userId = chatContainer.dataset.userid;
  
  
  if (message.To == userId) {
    
    //append message
    appendmessage(message)
    popupNotification(`You have a new message from ${message.Sender}.`)
    chatBody.scrollTop = chatBody.scrollHeight;
  } 

} 

function appendmessage(message) {
  console.log(message)
  const chatBody = document.querySelector(".chat-body"); // Select by class
  const receivedMessage = document.createElement("div");
  receivedMessage.classList.add("message", "received");

  // Create the gather container for the received message
  const gather = document.createElement("div");
  gather.classList.add("gather");

  // Create the received message image
  const receivedImage = document.createElement("img");
  receivedImage.src = "../static/img/avatar.svg";
  receivedImage.alt = "";

  // Create the received message content
  const receivedContent = document.createElement("div");
  receivedContent.classList.add("message-content");
  receivedContent.textContent = message.content
  // Append elements to the gather container
  gather.appendChild(receivedImage);
  gather.appendChild(receivedContent);

  // Create the received message time
  const receivedTime = document.createElement("div");
  receivedTime.classList.add("message-time01");
  receivedTime.textContent =formatTime( new Date());

  // Append elements to the received message
  receivedMessage.appendChild(gather);
  receivedMessage.appendChild(receivedTime);
  chatBody.appendChild(receivedMessage)


}

