export function newPostForm() {
            // Create the post section container
            const postSection = document.createElement("section");
            postSection.className = "sec00";
            const main = document.getElementById("main")
            main.innerHTML = ""

            // Add the "Create Post" form
            const createPostDiv = document.createElement("div");
            createPostDiv.className = "create-post";

            const form = document.createElement("form");
            const createPostContainer = document.createElement("div");
            createPostContainer.className = "create-post-container";

            const avatarImg = document.createElement("img");
            avatarImg.src = "../static/img/avatar.svg";
            avatarImg.alt = "avatar";

            const postInput = document.createElement("input");
            postInput.id = "create-post";
            postInput.placeholder = "What's on your mind?";
            postInput.className = "type";
            postInput.type = "text";
            postInput.name = "title";

            createPostContainer.appendChild(avatarImg);
            createPostContainer.appendChild(postInput);
            form.appendChild(createPostContainer);
            createPostDiv.appendChild(form);
            postSection.appendChild(createPostDiv);

            // Add modal containers
            const modalContainer = document.createElement("div");
            modalContainer.className = "modal-container";
            modalContainer.id = "modal-container";
            modalContainer.style.display = "none";

            const modalContainer02 = document.createElement("div");
            modalContainer02.className = "modal-container02";
            modalContainer02.id = "modal-container02";
            modalContainer02.style.display = "none";

            postSection.appendChild(modalContainer);
            postSection.appendChild(modalContainer02);
            main.appendChild(postSection)

    const createPostInput = document.getElementById('create-post');
    // const modalContainer = document.getElementById('modal-container');

  // Add event listener for the input field
  createPostInput.addEventListener('focus', () => {
      // Create the modal content
      const modalContent = document.createElement('div');
      modalContent.classList.add('modal-content');

      modalContent.innerHTML = `
          <form class="create-post-form" id="create-post-form">
       <div class="text">
        <p>Create Post</p>
        <p id="Post_error"></p>
       </div>
         <input id="title" placeholder="what's on your mind ?" class="type-title" type="text" name="title" required>
      <textarea id="content" placeholder="put your content here" class="type-body" name="content"  required></textarea>
              <div class="category-container">
                  ${['General', 'Technology', 'Science', 'Art', 'Sports'].map(category => `
                      <label class="category-option">
                          <input type="checkbox" name="category" value="${category.toLowerCase()}" class="category_value">
                          <span class="button-label">${category}</span>
                      </label>
                  `).join('')}
              </div>
              <div class="buttons">
                  <button type="submit" class="create-btn">Create Post</button>
                  <button type="button" class="cancel-btn">Cancel</button>
              </div>
          </form>
      `;
      modalContainer.innerHTML = '';
      modalContainer.appendChild(modalContent);
      modalContainer.style.display = 'flex';

      // Handle form submission
      const form = modalContent.querySelector('#create-post-form');
      const cancelButton = modalContent.querySelector('.cancel-btn');
      form.addEventListener('submit', handleNewPost);
 

      // Handle cancel button
      cancelButton.addEventListener('click', () => {
          modalContainer.style.display = 'none';
      });

      // Blur the input field to avoid multiple focus events
      createPostInput.blur();
  });
}

function handleNewPost(event) {
    event.preventDefault();

    const titleInput = document.getElementById('title');
    const contentInput = document.getElementById('content');
    const Post_error = document.getElementById("Post_error");

    // Reset error message
    Post_error.textContent = '';

    // Validate title and content length
    if (
        titleInput.value.trim().length < 8 || titleInput.value.trim().length > 150 ||
        contentInput.value.trim().length < 15 || contentInput.value.trim().length > 3000
    ) {
        Post_error.textContent = 'Check the length of the fields: 8-150 characters for title, 15-3000 characters for content';
        return;
    }

    // Get selected categories
    const categories = Array.from(document.querySelectorAll('.category_value:checked')).map(input => input.value);

    // Validate categories
    if (categories.length === 0) {
        Post_error.textContent = "Categories cannot be empty";
        return;
    }

    // Hide modal and show success notification
    const modal_container = document.getElementById("modal-container");
    modal_container.style.display = "none";
    let message = "Posted with success!!";
    popupNotification(message);

    // Prepare form data
    const formData = {
        title: titleInput.value.trim(),
        post_body: contentInput.value.trim(),
        categories: categories
    };

    console.log('Form Data:', formData);

    // Send form data via AJAX
    sendNewPost(formData);
}

function sendNewPost(formData) {
  fetch('/api/newPost', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
  })
  .then(response => response.json())
  .then(data => {
      if (data.success) {
          console.log('Post Created Successfully!');
        //   window.location.hash = '/';
      } else {
          alert('Post Creation Failed: ' + data.message);
      }
  })
  .catch(error => {
      console.error('Error:', error);
      alert('An error occurred. Please try again.');
  });
}

export function popupNotification(message = "") {
    const div = document.createElement("div")
    div.className = "notif"
    div.textContent = message
    document.body.appendChild(div)
    setTimeout(()=>{
        div.remove()
    }, 6000)
}