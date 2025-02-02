import { renderChat } from "./chat-copo.js";

export function renderSideBar() {
  // Create the sidebar overlay
  const sidebarOverlay = document.createElement("div");
  sidebarOverlay.classList.add("sidebar-overlay");
  sidebarOverlay.id = "sidebarOverlay";

  // Create the main sidebar container
  const sidebar = document.createElement("div");
  sidebar.classList.add("stky-sidebar");
  sidebar.id = "sidebar";

  // Create the online section
  const onlineSection = document.createElement("div");
  onlineSection.classList.add("sidebar-section", "online_section");

  // Create the section header
  const sectionHeader = document.createElement("div");
  sectionHeader.classList.add("section-header");

  // Create the section title
  const sectionTitle = document.createElement("span");
  sectionTitle.classList.add("section-title", "sticky_title");
  sectionTitle.textContent = "Online";

  // Create the user holder container
  const userHolder = document.createElement("div");
  userHolder.classList.add("user_holder");

  // Create the search group
  // const searchGroup = document.createElement("div");
  // searchGroup.classList.add("group");

  // // Create the search icon SVG
  // const searchIcon = document.createElementNS(
  //   "http://www.w3.org/2000/svg",
  //   "svg"
  // );
  // searchIcon.setAttribute("viewBox", "0 0 24 24");
  // searchIcon.setAttribute("aria-hidden", "true");
  // searchIcon.classList.add("search-icon");
  // const searchIconPath = document.createElementNS(
  //   "http://www.w3.org/2000/svg",
  //   "path"
  // );
  // searchIconPath.setAttribute(
  //   "d",
  //   "M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z"
  // );
  // searchIcon.appendChild(searchIconPath);

  // // Create the search input
  // const searchInput = document.createElement("input");
  // searchInput.id = "query";
  // searchInput.classList.add("input");
  // searchInput.type = "search";
  // searchInput.placeholder = "Search...";
  // searchInput.name = "searchbar";

  // Append the search icon and input to the search group
  // searchGroup.appendChild(searchIcon);
  // searchGroup.appendChild(searchInput);

  // // Append the search group to the user holder
  // userHolder.appendChild(searchGroup);

  // Append the section title and user holder to the section header
  sectionHeader.appendChild(sectionTitle);
  sectionHeader.appendChild(userHolder);

  // Create the sidebar links container
  const sidebarLinks = document.createElement("div");
  sidebarLinks.classList.add("sidebar-links", "online-guys");
  // Append the section header and sidebar links to the online section
  onlineSection.appendChild(sectionHeader);
  onlineSection.appendChild(sidebarLinks);

  // Append the online section to the sidebar
  sidebar.appendChild(onlineSection);

  // Append the sidebar overlay and sidebar to the main container
  const main = document.querySelector(".side_bar_main");
  if (main) {
    main.appendChild(sidebarOverlay);
    main.appendChild(sidebar);
  } else {
    console.error("Main element not found!");
  }

  // Fetch users from the API
  fetch("/api/Users") // Replace with your actual API endpoint
    .then((response) => {
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.json();
    })
    .then((users) => {
      // Iterate over the users and create elements for each
      users.forEach((user) => {
        // Create the user holder for the online user
        const onlineUserHolder = document.createElement("div");
        onlineUserHolder.classList.add("user_holder");

        // Create the online user link
        const onlineUserLink = document.createElement("div");
        onlineUserLink.href = "";
        onlineUserLink.classList.add("sidebar-link", "onlines");
        onlineUserLink.setAttribute("data-id", user.id);

        // Create the user avatar image
        const userAvatar = document.createElement("img");
        userAvatar.src = "../static/img/avatar.svg"; // Default avatar
        userAvatar.alt = "";

        // Create the user name span
        const userName = document.createElement("span");
        userName.textContent = user.username; // Use the username from the API

        // Append the avatar and name to the link
        onlineUserLink.appendChild(userAvatar);
        onlineUserLink.appendChild(userName);

        // Create the online status indicator
        onlineUserHolder.appendChild(onlineUserLink);
        if (user.online) {
          const onlineStatus = document.createElement("span");
          onlineStatus.classList.add("online");
          onlineUserHolder.appendChild(onlineStatus);
        }

        // Append the link and status to the user holder

        // Append the user holder to the sidebar links
        sidebarLinks.appendChild(onlineUserHolder);
      });
    })
    .catch((error) => {
      console.error("Error fetching users:", error);
    });
    sidebarLinks.addEventListener('click', function (event) {
        if (event.target.classList.contains('user_holder')) {
            let target = event.target;
        
            // Find the .onlines element within the target
            let sidebar = target.querySelector(".onlines");
        
            // Check if .onlines exists and has a data-id attribute
            if (sidebar && sidebar.dataset.id) {
                let userId = Number(sidebar.dataset.id);
        
                // Find the <span> within .onlines
                let usernameSpan = sidebar.querySelector("span");
        
                // Check if the <span> exists and retrieve its text content
                if (usernameSpan) {
                    let username = usernameSpan.textContent || usernameSpan.innerText;
        
                    // Log the userId and username
                    renderChat(userId, username);
                } else {
                    console.error("No <span> found inside .onlines");
                }
            } else {
                console.error("No .onlines element or data-id attribute found");
            }
        }
    });

}

export function sidebar() {
    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    const body = document.body;

    function toggleSidebar() {
      sidebar.classList.toggle("open");
      sidebarOverlay.classList.toggle("show");
      body.classList.toggle("sidebar-open");
    }

    sidebarToggle.addEventListener("click", toggleSidebar);
    sidebarOverlay.addEventListener("click", toggleSidebar);
}





