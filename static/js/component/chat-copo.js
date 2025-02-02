import { socket } from "../script.js";
import { renderSideBar } from "./sidebar_copo.js";
import { throttle } from "./post_sec-copo.js";



export function renderChat(userid, username) {
  let offset = 0
  // Create the main chat container
  const chatContainer = document.createElement("div");
  chatContainer.classList.add("chat-container");
  chatContainer.setAttribute("data-userid", userid);

  // Create the chat header
  const chatHeader = document.createElement("div");
  chatHeader.classList.add("chat-header");

  // Create the toggle users button
  const toggleUsersButton = document.createElement("button");
  toggleUsersButton.id = "toggle_users";
  const toggleIcon = document.createElement("i");
  toggleIcon.classList.add("fa-solid", "fa-arrow-left");
  toggleUsersButton.appendChild(toggleIcon);

  // Create the chat header title
  const chatHeaderTitle = document.createElement("h3");
  chatHeaderTitle.textContent = username;

  // Create the controls container
  const controls = document.createElement("div");
  controls.classList.add("controls");

  // Create the minimize button
  const minimizeBtn = document.createElement("button");
  minimizeBtn.classList.add("control-button");
  minimizeBtn.id = "minimizeBtn";
  minimizeBtn.textContent = "−";

  // Create the close button
  const closeBtn = document.createElement("button");
  closeBtn.classList.add("control-button");
  closeBtn.id = "closeBtn";
  closeBtn.textContent = "×";

  // Append buttons to controls
  controls.appendChild(minimizeBtn);
  controls.appendChild(closeBtn);

  // Append elements to the chat header
  chatHeader.appendChild(toggleUsersButton);
  chatHeader.appendChild(chatHeaderTitle);
  chatHeader.appendChild(controls);

  // Create the chat body
  const chatBody = document.createElement("div");
  chatBody.scrollTop = chatBody.scrollHeight;
  chatBody.classList.add("chat-body");
  chatBody.id = "chatBody";


  async function fetchMessages() {
    try {
      const response = await fetch(`/api/messages?user_id=${userid}&offset=${offset}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const messages = await response.json();
offset+=10
    // 1. Save the current scroll position
    const scrollTopBefore = chatBody.scrollTop;
    const scrollHeightBefore = chatBody.scrollHeight;
      appendMessages(messages);
      const scrollHeightAfter = chatBody.scrollHeight;
      chatBody.scrollTop = scrollTopBefore + (scrollHeightAfter - scrollHeightBefore);

    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  }
  // Function to append messages to the chat body
function appendMessages(messages) {
  if (!messages) return 
  messages.forEach(message => {
    if (message.sender_id === userid) {
      // Create a received message
      const receivedMessage = createReceivedMessage(message);
      chatBody.insertBefore(receivedMessage, chatBody.firstChild);
        } else {
      // Create a sent message
      const sentMessage = createSentMessage(message);
      chatBody.insertBefore(sentMessage, chatBody.firstChild);
    }
  });
}
function createReceivedMessage(message) {

  const receivedMessage = document.createElement("div");
  receivedMessage.classList.add("message", "received");

  const gather = document.createElement("div");
  gather.classList.add("gather");

  const receivedImage = document.createElement("img");
  receivedImage.src = "../static/img/avatar.svg";
  receivedImage.alt = "";

  const receivedContent = document.createElement("div");
  receivedContent.classList.add("message-content");
  receivedContent.textContent = message.content;

  const receivedTime = document.createElement("div");
  receivedTime.classList.add("message-time01");
  receivedTime.textContent = formatTime(message.sent_at);

  gather.appendChild(receivedImage);
  gather.appendChild(receivedContent);
  receivedMessage.appendChild(gather);
  receivedMessage.appendChild(receivedTime);

  return receivedMessage;
}

// Function to create a sent message element
function createSentMessage(message) {
  const sentMessage = document.createElement("div");
  sentMessage.classList.add("message", "sent");

  const sentContent = document.createElement("div");
  sentContent.classList.add("message-content");
  sentContent.textContent = message.content;

  const sentTime = document.createElement("div");
  sentTime.classList.add("message-time");
  sentTime.textContent = formatTime(message.sent_at);

  sentMessage.appendChild(sentContent);
  sentMessage.appendChild(sentTime);

  return sentMessage;
}
fetchMessages()

  // Create the chat footer
  const chatFooter = document.createElement("div");
  chatFooter.classList.add("chat-footer");
  chatFooter.id = "chatFooter";

  // Create the chat input form
  const chatForm = document.createElement("form");
  chatForm.classList.add("chat-input");
  chatForm.id = "messageForm";

  // Create the message input field
  const messageInput = document.createElement("input");
  messageInput.type = "text";
  messageInput.classList.add("message-input");
  messageInput.placeholder = "Write a message...";
  messageInput.id = "messageInput";

  // Create the send button
  const sendButton = document.createElement("button");
  sendButton.id = "sendmessage";
  sendButton.type = "submit";
  sendButton.classList.add("send-button");
  const sendIcon = document.createElement("i");
  sendIcon.classList.add("fa-solid", "fa-paper-plane");
  sendButton.appendChild(sendIcon);

  // Append input and button to the form
  chatForm.appendChild(messageInput);
  chatForm.appendChild(sendButton);

  // Append the form to the chat footer
  chatFooter.appendChild(chatForm);

  // Append all sections to the chat container
  chatContainer.appendChild(chatHeader);
  chatContainer.appendChild(chatBody);
  chatContainer.appendChild(chatFooter);

  const chat_box_main = document.querySelector(".chat_box_main");
  if (chat_box_main) {
    chat_box_main.innerHTML = "";
    chat_box_main.appendChild(chatContainer);
  } else {
    console.log("there is no chat section");
  }

  // //**** * message box *** /

  const messageForm = document.getElementById("messageForm");
  chatBody.classList.toggle("active");
  chatFooter.classList.toggle("active");
  minimizeBtn.textContent = "+";
  // Toggle chat visibility
  minimizeBtn.addEventListener("click", () => {
    chatBody.classList.toggle("active");
    chatFooter.classList.toggle("active");
    minimizeBtn.textContent = chatBody.classList.contains("active") ? "−" : "+";
  });

  closeBtn.addEventListener("click", () => {
    document.querySelector(".chat-container").style.display = "none";
  });


  // Send message
  messageForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const message = messageInput.value.trim();

    if (message) {
      const jsonMessage = {
        To: userid,
        content: message,
        timestamp: new Date(),
      };

      socket.send(JSON.stringify(jsonMessage));
      renderSideBar()

      const sentMessage = document.createElement("div");
      sentMessage.classList.add("message", "sent");

      // Create the sent message content
      const sentContent = document.createElement("div");
      sentContent.classList.add("message-content");
      sentContent.textContent = message;

      // Create the sent message time
      const sentTime = document.createElement("div");
      sentTime.classList.add("message-time");
      sentTime.textContent = formatTime(new Date());

      // Append elements to the sent message
      sentMessage.appendChild(sentContent);
      sentMessage.appendChild(sentTime);
      chatBody.appendChild(sentMessage);
      messageInput.value = "";
      chatBody.scrollTop = chatBody.scrollHeight;
    }
  })

  const throttledFetchMessages = throttle(fetchMessages, 1000); // Throttle to 1 second

  
  chatBody.addEventListener("scroll", () => {
    // Check if the user has scrolled to the top (for loading older messages)
    if (chatBody.scrollTop === 0) {
        throttledFetchMessages();
    }
});
}

// Function to format the time (optional)
export function formatTime(datestring) {
let date = new Date(datestring)


  
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const inputDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const timeFormatter = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
  });

  const dateFormatter = new Intl.DateTimeFormat('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric'
  });

  if (inputDate.getTime() === today.getTime()) {
      return `Today at ${timeFormatter.format(date)}`;
  } else if (inputDate.getTime() === yesterday.getTime()) {
      return `Yesterday at ${timeFormatter.format(date)}`;
  } else {
      return `${dateFormatter.format(date)} at ${timeFormatter.format(date)}`;
  }
}




