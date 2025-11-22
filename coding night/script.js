// Load data from localStorage or initialize
let users = JSON.parse(localStorage.getItem('users')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let posts = JSON.parse(localStorage.getItem('posts')) || [];

// Auto-open feed if user is logged in
window.onload = () => { if(currentUser) openFeed(); renderPosts(); };

// ---------------- Auth ----------------
function showLogin() {
  document.getElementById('signupPage').style.display='none';
  document.getElementById('loginPage').style.display='block';
}

function showSignup() {
  document.getElementById('loginPage').style.display='none';
  document.getElementById('signupPage').style.display='block';
}

function signup() {
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const pass = document.getElementById('signupPassword').value.trim();
  if(!name || !email || !pass) return alert("Fill all fields");
  if(users.find(u=>u.email===email)) return alert("Email already exists");

  const user = {name,email,password:pass};
  users.push(user);
  saveUsers();
  loginUser(user);
}

function login() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPassword').value.trim();
  const user = users.find(u=>u.email===email && u.password===pass);
  if(!user) return alert("Invalid credentials");
  loginUser(user);
}

function loginUser(user) {
  currentUser = user;
  localStorage.setItem('currentUser', JSON.stringify(user));
  openFeed();
}

function logout() {
  currentUser = null;
  localStorage.removeItem('currentUser');
  document.getElementById('feedPage').style.display='none';
  document.getElementById('loginPage').style.display='block';
}

// ---------------- Storage Functions ----------------
function saveUsers(){ localStorage.setItem('users', JSON.stringify(users)); }
function savePosts(){ localStorage.setItem('posts', JSON.stringify(posts)); }

// ---------------- Feed ----------------
function openFeed() {
  document.getElementById('signupPage').style.display='none';
  document.getElementById('loginPage').style.display='none';
  document.getElementById('feedPage').style.display='block';
  document.getElementById('profileName').innerText=currentUser.name;
  document.getElementById('welcomeUser').innerText="Welcome, "+currentUser.name;
  renderPosts();
}

// ---------------- Posts ----------------
function createPost() {
  const text = document.getElementById('postText').value.trim();
  const image = document.getElementById('postImage').value.trim();
  if(!text && !image) return alert("Add text or image");
  
  const post = {
    id: Date.now(),
    user: currentUser.name,
    text,
    image,
    likes: 0,
    likedBy: [],
    comments: [],
    timestamp: new Date()
  };
  posts.unshift(post);
  savePosts();
  document.getElementById('postText').value='';
  document.getElementById('postImage').value='';
  renderPosts();
}

function likePost(id) {
  const post = posts.find(p=>p.id===id);
  if(!post) return;
  if(post.likedBy.includes(currentUser.name)) {
    post.likedBy = post.likedBy.filter(u=>u!==currentUser.name);
    post.likes--;
  } else {
    post.likedBy.push(currentUser.name);
    post.likes++;
  }
  savePosts();
  renderPosts();
}

function deletePost(id) {
  const post = posts.find(p=>p.id===id);
  if(post.user !== currentUser.name) return alert("Cannot delete others' posts");
  if(confirm("Delete this post?")) {
    posts = posts.filter(p=>p.id!==id);
    savePosts();
    renderPosts();
  }
}

// ---------------- Comments ----------------
function addComment(postId) {
  const input = document.getElementById('commentInput'+postId);
  const text = input.value.trim();
  if(!text) return;
  const post = posts.find(p=>p.id===postId);
  post.comments.push({user:currentUser.name,text});
  input.value='';
  savePosts();
  renderPosts();
}

function deleteComment(postId, index) {
  const post = posts.find(p=>p.id===postId);
  const comment = post.comments[index];
  if(comment.user !== currentUser.name) return alert("Cannot delete others' comments");
  post.comments.splice(index,1);
  savePosts();
  renderPosts();
}

// ---------------- Render ----------------
function renderPosts() {
  const container = document.getElementById('postsContainer');
  container.innerHTML = '';

  posts.forEach(post => {
    const commentsHTML = post.comments.map((c,i)=>`
      <p><strong>${c.user}:</strong> ${c.text} ${c.user===currentUser.name?`<button onclick="deleteComment(${post.id},${i})">Delete</button>`:''}</p>
    `).join('');

    const div = document.createElement('div');
    div.classList.add('post');
    div.innerHTML = `
      <h4>
        ${post.user} 
        ${post.user===currentUser.name?`<button onclick="deletePost(${post.id})">Delete Post</button>`:''}
      </h4>
      <p>${post.text}</p>
      ${post.image?`<img src="${post.image}" alt="Post Image">`:''}
      <div class="buttons">
        <button onclick="likePost(${post.id})">❤️ ${post.likes}</button>
      </div>
      <div class="comments">
        ${commentsHTML}
        <input type="text" id="commentInput${post.id}" placeholder="Write a comment...">
        <button onclick="addComment(${post.id})">Comment</button>
      </div>
    `;
    container.appendChild(div);
  });
}

