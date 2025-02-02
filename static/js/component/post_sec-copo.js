import {
  sendCommentRequest,
  sendReaction
} from "./fetching_data/post_data.js"


 export function throttle(func, limit) {
  let inThrottle;
  return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
          func.apply(context, args);
          inThrottle = true;
          setTimeout(() => inThrottle = false, limit);
      }
  };
}


export async function renderPost() {
  // Fetch posts from the Go server

  const main = document.querySelector("main");
  const postSection = document.createElement("section");
  postSection.className = "sec01";
  main.appendChild(postSection);
  let offset = 0
// Throttled version of the loadMorePosts function
const throttledLoadMorePosts = throttle(loadMorePosts, 500); // Throttle to 1 second

// Function to check if more content needs to be loaded
function check_if_needs_more_content() {
  // Calculate the distance from the bottom of the window to the bottom of the document
  const documentHeight = document.documentElement.scrollHeight;
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const windowHeight = window.innerHeight;
  const pixelsFromWindowBottomToBottom = documentHeight - scrollTop - windowHeight;

  // If the user is within 100 pixels of the bottom, load more content
  if (pixelsFromWindowBottomToBottom < 300) {
    throttledLoadMorePosts();
  }
}

// Add scroll event listener to the document
document.addEventListener('scroll', function () {
  
  // Check if the user is at or near the bottom of the page
  check_if_needs_more_content()
});




// Load the first set of posts when the page loads
loadMorePosts();


  async function loadMorePosts() {

    await fetch(`/api/getPost?offset=${offset}`)
    .then((response) => response.json())
    .then((posts) => {
      if (!main) {
        console.error("Main element not found!");
        return;
      }
      posts.forEach((post) => {
        const postContainer = document.createElement("div");
        postContainer.className = "post-container";
        postContainer.setAttribute("data-post-id", post.ID);

        // Add post content
        const postContent = document.createElement("div");
        postContent.className = "post-content";

        // Add title row
        const titleRow = document.createElement("div");
        titleRow.className = "title-row";

        const title = document.createElement("div");
        title.className = "title";
        title.textContent = post.title;

        const reactions = document.createElement("div");
        reactions.className = "reactions";

        const likeButton = document.createElement("button");
        likeButton.className = "like";
        likeButton.innerHTML = '<i class="fa-solid fa-heart"></i>';

        const dislikeButton = document.createElement("button");
        dislikeButton.className = "dislike";
        dislikeButton.innerHTML = '<i class="fa-solid fa-heart-crack"></i>';

        const commentsButton = document.createElement("button");
        commentsButton.className = "comments_btn";
        commentsButton.innerHTML = '<i class="fa-solid fa-comment"></i>';

        reactions.appendChild(likeButton);
        reactions.appendChild(dislikeButton);
        reactions.appendChild(commentsButton);
        titleRow.appendChild(title);
        titleRow.appendChild(reactions);
        postContent.appendChild(titleRow);

        // Add categories
        const categoriesDiv = document.createElement("div");
        categoriesDiv.className = "categories";

        post.categories.forEach((cat) => {
          const catName = document.createElement("p");
          catName.className = "cat-name";
          catName.textContent = cat;
          categoriesDiv.appendChild(catName);
        });

        postContent.appendChild(categoriesDiv);

        // Add post body
        const postBody = document.createElement("div");
        postBody.className = "post-body";

        const postBodyText = document.createElement("p");
        postBodyText.textContent = post.post_body;

        postBody.appendChild(postBodyText);
        postContent.appendChild(postBody);

        // Add post info row
        const postInfoRow = document.createElement("div");
        postInfoRow.className = "post_info_row";

        const postOwnerInfo = document.createElement("div");
        postOwnerInfo.className = "post_owner-info";

        const ownerAvatar = document.createElement("img");
        ownerAvatar.src = "../static/img/avatar.svg";
        ownerAvatar.alt = "";

        const userTime = document.createElement("div");
        userTime.className = "user_time";

        const username = document.createElement("p");
        username.className = "username";
        username.textContent = post.Author;

        const timeAgo = document.createElement("p");
        timeAgo.className = "timeago";
        timeAgo.textContent = post.TimeAgo_com;

        userTime.appendChild(username);
        userTime.appendChild(timeAgo);
        postOwnerInfo.appendChild(ownerAvatar);
        postOwnerInfo.appendChild(userTime);
        postInfoRow.appendChild(postOwnerInfo);

        const postOwnerRec = document.createElement("div");
        postOwnerRec.className = "post_owner_rec";

        const likes = document.createElement("p");
        likes.className = "likes";
        likes.textContent = `${post.likes} Likes`;

        const dislikes = document.createElement("p");
        dislikes.className = "dislikes";
        dislikes.textContent = `${post.dislikes} Dislikes`;

        const commentsCount = document.createElement("p");
        commentsCount.className = "comments";
        let n = 0;
        if (post.Comments) {
          n = post.Comments.length;
        }

        commentsCount.textContent = `${n} Comments`;

        postOwnerRec.appendChild(likes);
        postOwnerRec.appendChild(dislikes);
        postOwnerRec.appendChild(commentsCount);
        postInfoRow.appendChild(postOwnerRec);
        postContent.appendChild(postInfoRow);

        // Add comments container
        const commentsContainer = document.createElement("div");
        commentsContainer.className = "comments-container";
        commentsContainer.style.display = "none";

        // Add comment input field
        const commentField = document.createElement("form");
        commentField.className = "comment_field";
        commentField.id = "comment_field";

        const circle = document.createElement("div");
        circle.className = "circle";

        const commentAvatarLink = document.createElement("a");
        commentAvatarLink.className = "comment-avatar";
        commentAvatarLink.href = "/";

        const commentAvatarImg = document.createElement("img");
        commentAvatarImg.src = "../static/img/avatar.svg";
        commentAvatarImg.alt = "";

        commentAvatarLink.appendChild(commentAvatarImg);
        circle.appendChild(commentAvatarLink);

        const commentInput = document.createElement("input");
        commentInput.className = "comment_input";
        commentInput.id = "comment_input";
        commentInput.name = "comment_input";
        commentInput.type = "text";
        commentInput.placeholder = "Add a comment...";

        const commentSubmitButton = document.createElement("button");
        commentSubmitButton.className = "comment-sub-btn";
        commentSubmitButton.textContent = "Add comment";

        commentField.appendChild(circle);
        commentField.appendChild(commentInput);
        commentField.appendChild(commentSubmitButton);

        commentsContainer.appendChild(commentField);

        // Add comments
        if (post.Comments) {
          post.Comments.forEach((comment) => {
            const commentSection = document.createElement("div");
            commentSection.className = "comment_section";

            const commentHolder = document.createElement("div");
            commentHolder.className = "comment_holder";

            const commentAuthorLink = document.createElement("a");
            commentAuthorLink.href = "";

            const commentAuthorImg = document.createElement("img");
            commentAuthorImg.src = "../static/img/avatar.svg";
            commentAuthorImg.alt = "";

            const commentAuthorName = document.createTextNode(comment.author);

            commentAuthorLink.appendChild(commentAuthorImg);
            commentAuthorLink.appendChild(commentAuthorName);

            // const commentReactions = document.createElement("div");
            // commentReactions.className = "reactions comment_react";

            // const commentLikeButton = document.createElement("button");
            // commentLikeButton.className = "likes";
            // commentLikeButton.innerHTML = '<i class="fa-solid fa-heart"></i>';

            // const commentDislikeButton = document.createElement("button");
            // commentDislikeButton.className = "dislikes";
            // commentDislikeButton.innerHTML =
            //   '<i class="fa-solid fa-heart-crack"></i>'; 

            // commentReactions.appendChild(commentLikeButton);
            // commentReactions.appendChild(commentDislikeButton);
            commentHolder.appendChild(commentAuthorLink);
            // commentHolder.appendChild(commentReactions);
            commentSection.appendChild(commentHolder);

            const commentContent = document.createElement("div");
            commentContent.className = "comment_content";

            const commentBody = document.createElement("p");
            commentBody.className  
            = "comment-body";
            commentBody.textContent = comment.comment_content;

            const commentOwnerRec = document.createElement("div");
            commentOwnerRec.className = "comment_owner_rec";

            // const commentLikes = document.createElement("p");
            // commentLikes.className = "likes";
            // commentLikes.textContent = `${comment.likes} Likes`;

            // const commentDislikes = document.createElement("p");
            // commentDislikes.className = "dislikes";
            // commentDislikes.textContent = `${comment.dislikes} Dislikes`;

            const commentTimeAgo = document.createElement("p");
            commentTimeAgo.className = "timeago";
            commentTimeAgo.textContent = comment.TimeAgo_com;

            // commentOwnerRec.appendChild(commentLikes);
            // commentOwnerRec.appendChild(commentDislikes);
            commentOwnerRec.appendChild(commentTimeAgo);
            commentContent.appendChild(commentBody);
            commentContent.appendChild(commentOwnerRec);
            commentSection.appendChild(commentContent);
            commentsContainer.appendChild(commentSection);
          });
        }

        postContent.appendChild(commentsContainer);
        postContainer.appendChild(postContent);
        postSection.appendChild(postContainer);
      });

      // Append the post section to the main element

      // Add event listeners for comment buttons
      const commentBtns = document.querySelectorAll(".comments_btn");
      const commentsContainers = document.querySelectorAll(
        ".comments-container"
      );

      commentBtns.forEach((btn, index) => {
        btn.addEventListener("click", () => {
          const container = commentsContainers[index];
          if (container.style.display === "none" || !container.style.display) {
            container.style.display = "block";
          } else {
            container.style.display = "none";
          }
        });
      });
    })
    .catch((error) => {
      console.error("Error fetching posts:", error);
    });

  //  ******  reactions ***** // 
  const likeButtons = document.querySelectorAll(".like");
  const dislikeButtons = document.querySelectorAll(".dislike");
  
  likeButtons.forEach((button) => {
      button.addEventListener("click", () => {
          const postID = button.closest(".post-container").dataset.postId;
          sendReaction(postID, "LIKE");
      });
  });
  
  dislikeButtons.forEach((button) => {
      button.addEventListener("click", () => {
          const postID = button.closest(".post-container").dataset.postId;
          sendReaction(postID, "DISLIKE");
      });
  });
  offset += 10

  }
} 



export function attachFormListener() {
  document.querySelector(".sec01").addEventListener("submit", function (event) {
    if (event.target.tagName === "FORM") {
      event.preventDefault();
      const post = event.target.closest(".post-container");
      const formData = {
        Post_id: Number(post.dataset.postId),
        comment_content: post.querySelector(".comment_input").value, // Use the form's input field
      };

      sendCommentRequest(formData, event);
    }
  });
}


export function truncateText(elements, wordLimit) {
  elements.forEach((element) => {
    const fullText = element.textContent.trim();
    const words = fullText.split(" ");

    if (words.length > wordLimit) {
      const shortText = words.slice(0, wordLimit).join(" ");
      element.textContent = `${shortText}... `;

      const toggleLink = document.createElement("a");
      toggleLink.classList.add("toggle-link");
      toggleLink.textContent = "See More";
      toggleLink.href = "#";

      let isExpanded = false;

      toggleLink.addEventListener("click", (e) => {
        e.preventDefault();
        isExpanded = !isExpanded;

        if (isExpanded) {
          element.textContent = fullText;
          toggleLink.textContent = "Hide";
        } else {
          element.textContent = `${shortText}... `;
          toggleLink.textContent = "See More";
        }

        element.appendChild(toggleLink);
      });

      element.appendChild(toggleLink);
    }
  });
}
