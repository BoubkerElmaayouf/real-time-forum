export function  sendReaction(postID, reaction) {
    fetch("/api/reaction", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            post_id: postID,
            reaction: reaction,
        }),
    })
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                console.log("Reaction updated successfully!");
                updateReactionCounts(postID, data.likes, data.dislikes);
                // Optionally, update the UI to reflect the new reaction count
            } else {
                console.error("Failed to update reaction:", data.message);
            }
        })
        .catch((error) => {
            console.error("Error:", error);
        });
} 

function updateReactionCounts(postID, likes, dislikes) {
  // Find the post container using the postID
  const postContainer = document.querySelector(`.post-container[data-post-id="${postID}"]`);
  if (!postContainer) {
      console.error("Post container not found!");
      return;
  }

  // Find the like and dislike count elements within the post container
  const likeCountElement = postContainer.querySelector(".likes");
  const dislikeCountElement = postContainer.querySelector(".dislikes");

  // Update the text content of the elements with the new counts
  if (likeCountElement) {
      likeCountElement.textContent = `${likes} Likes`;
  }
  if (dislikeCountElement) {
      dislikeCountElement.textContent = `${dislikes} Dislikes`;
  }

  console.log(`Updated counts for post ${postID}: Likes = ${likes}, Dislikes = ${dislikes}`);
}


// ****  comments **** // 


export function sendCommentRequest(formData, event) {
    fetch("/api/CreateComment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    })
      .then((response) => {
        console.log(response);
        return response.json();
      })
      .then((data) => {
        if (data.success) {
          console.log("commented  successfully!");
          updateUI(data.comment, data.commentCount,event);
  
          // Redirect or update the UI
        } else {
          alert("comment failed: " + data.message);
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("An error occurred. Please try again.");
      });
  }
  
  function updateUI(comment,commentCounter ,event) {
    // Find the closest .post_container
    const comment_container = event.target.closest(".comments-container");
    const post_container = event.target.closest(".post-container");
    const   comment_counter = post_container.querySelector(".comments")  
    if (comment_counter) {
      comment_counter.textContent = commentCounter + " comments"
    }

  
    if (comment_container) {
      // Example: Add the new comment to the UI
      // Create the main comment section container
      const commentSection = document.createElement("div");
      commentSection.classList.add("comment_section");
  
      // Create the comment holder div
      const commentHolder = document.createElement("div");
      commentHolder.classList.add("comment_holder");
  
      // Create the anchor tag with the user's avatar and username
      const userLink = document.createElement("a");
      userLink.setAttribute("href", ""); // Add the appropriate link if needed
  
      const userAvatar = document.createElement("img");
      userAvatar.setAttribute("src", "../static/img/avatar.svg");
      userAvatar.setAttribute("alt", "");
  
      const username = document.createTextNode(comment.author);
  
      userLink.appendChild(userAvatar);
      userLink.appendChild(username);
  

  
      // Append the user link and reactions to the comment holder
      commentHolder.appendChild(userLink);
  
      // Create the comment content div
      const commentContent = document.createElement("div");
      commentContent.classList.add("comment_content");
  
      // Create the comment body paragraph
      const commentBody = document.createElement("p");
      commentBody.classList.add("comment-body");
      commentBody.textContent = comment.comment_content;
  
      // Create the comment owner recommendations div
      const commentOwnerRec = document.createElement("div");
      commentOwnerRec.classList.add("comment_owner_rec");
  

      // Create the time ago paragraph
      const timeAgo = document.createElement("p");
      timeAgo.classList.add("timeago");
      timeAgo.textContent = "Just now";
  
      // Append the likes, dislikes, and time ago to the comment owner recommendations div
 
      commentOwnerRec.appendChild(timeAgo);
  
      // Append the comment body and owner recommendations to the comment content div
      commentContent.appendChild(commentBody);
      commentContent.appendChild(commentOwnerRec);
  
      // Append the comment holder and comment content to the main comment section
      commentSection.appendChild(commentHolder);
      commentSection.appendChild(commentContent);
  
      // Append the comment section to the desired parent element in the DOM
      if (comment_container.children.length > 0) {
        // If there's at least one child, insert the new comment after the first child
        comment_container.insertBefore(
          commentSection,
          comment_container.children[1]
        );
      } else {
        // If there are no children, just append the new comment
        comment_container.appendChild(commentSection);
      }
  
      const commentInput = comment_container.querySelector('.comment_input');
      if (commentInput) {
        commentInput.value = '';
      }
  
      console.log("UI updated successfully!");
    } else {
      console.error("Could not find .post_container to update UI.");
    }
  }