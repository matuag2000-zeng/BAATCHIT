import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../config/axios.js";
import { useUser } from "../context/user.context.jsx";

const Home = () => {
  const navigate = useNavigate();
  const { user, logout, notification, setNotification } = useUser();
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [removedFriends, setRemovedFriends] = useState([]);
  const [error, setError] = useState("");
  const [renameDrafts, setRenameDrafts] = useState({});

  const loadDashboard = async () => {
    try {
      const [friendsResponse, requestsResponse, removedResponse] = await Promise.all([
        axios.get("/friends"),
        axios.get("/friends/requests"),
        axios.get("/friends/removed"),
      ]);

      setFriends(friendsResponse.data.friends);
      setRequests(requestsResponse.data.requests);
      setRemovedFriends(removedResponse.data.removed || []);
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to load dashboard");
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const respondToRequest = async (friendshipId, action) => {
    try {
      await axios.patch(`/friends/${friendshipId}/respond`, { action });
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to update request");
    }
  };

  const saveNickname = async (friendshipId) => {
    try {
      await axios.patch(`/friends/${friendshipId}/nickname`, {
        nickname: renameDrafts[friendshipId] || "",
      });
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to rename friend");
    }
  };

  const removeFriend = async (friendshipId) => {
    try {
      const response = await axios.delete(`/friends/${friendshipId}`);
      setNotification(response.data.message || "Friend removed");
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to remove friend");
    }
  };

  const resendFriendRequest = async (friendshipId) => {
    try {
      const response = await axios.post(`/friends/${friendshipId}/resend`);
      setNotification(response.data.message || "Friend request sent again");
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to send request again");
    }
  };

  const deleteRemovedFriend = async (friendshipId) => {
    try {
      const response = await axios.delete(`/friends/${friendshipId}/permanent`);
      setNotification(response.data.message || "Removed friend deleted");
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to delete removed friend");
    }
  };

  return (
    <main className="dashboard-shell">
      {notification ? <div className="auth-toast">{notification}</div> : null}
      <section className="dashboard-topbar">
        <div>
          <p className="hero-kicker">Secure Dashboard</p>
          <h1 className="font">स्वाGAT HAI</h1>
          <p className="dashboard-subtle">
            Signed in as <strong>{user?.email}</strong>. Other users still never see it.
          </p>
        </div>

        <button className="ghost-button" onClick={logout}>
          Log Out
        </button>
      </section>

      {error ? <p className="banner-error">{error}</p> : null}

      <section className="dashboard-grid">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Your Info</p>
              <h2>Account details</h2>
            </div>
          </div>

          <div className="friend-card">
            <div className="friend-card-top">
              <div>
                <p className="friend-label">Logged in email</p>
                <span className="friend-meta">{user?.email}</span>
              </div>
              <span className="pill">Private</span>
            </div>
            <p className="empty-state">
              
            </p>
          </div>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Friend Requests</p>
              <h2>Stay anonymous, still stay connected</h2>
            </div>
          </div>

          <div className="request-list">
            {requests.length === 0 ? (
              <p className="empty-state">No pending requests right now.</p>
            ) : (
              requests.map((request) => (
                <div className="request-card" key={request._id}>
                  <div>
                    <h3>{request.friendLabel}</h3>
                    <p>
                      {request.direction === "incoming" ? "Wants to connect from" : "You sent a request in"}{" "}
                      {request.room?.name}
                    </p>
                  </div>

                  {request.direction === "incoming" ? (
                    <div className="request-actions">
                      <button
                        className="ghost-button"
                        onClick={() => respondToRequest(request._id, "reject")}
                      >
                        Decline
                      </button>
                      <button
                        className="primary-button"
                        onClick={() => respondToRequest(request._id, "accept")}
                      >
                        Accept
                      </button>
                    </div>
                  ) : (
                    <span className="pill">Pending</span>
                  )}
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Friends</p>
            <h2>Your private मित्र list</h2>
          </div>
        </div>

        <div className="friend-grid">
          {friends.length === 0 ? (
            <p className="empty-state">
              No accepted मित्र yet. Send a request inside a room to build your list.
            </p>
          ) : (
            friends.map((friend) => (
              <article className="friend-card" key={friend._id}>
                <div className="friend-card-top">
                  <div>
                    <p className="friend-label">{friend.privateNickname || friend.friendLabel}</p>
                    <span className="friend-meta">
                      Seen as {friend.friendLabel} in {friend.room?.name}
                    </span>
                  </div>
                  <span className="pill">Anonymous</span>
                </div>

                <div className="nickname-row">
                  <input
                    className="auth-input"
                    value={renameDrafts[friend._id] ?? friend.privateNickname ?? ""}
                    onChange={(event) =>
                      setRenameDrafts((current) => ({
                        ...current,
                        [friend._id]: event.target.value,
                      }))
                    }
                    placeholder="Private nickname e.g. Study buddy"
                  />
                  <button className="ghost-button" onClick={() => saveNickname(friend._id)}>
                    Save
                  </button>
                  <button
                    className="primary-button"
                    onClick={() => navigate(`/friends/${friend._id}/chat`)}
                  >
                    Private Chat
                  </button>
                  <button className="ghost-button" onClick={() => removeFriend(friend._id)}>
                    Remove
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Removed मित्र</p>
            <h2>Send a request again if removal happened by mistake</h2>
          </div>
        </div>

        <div className="friend-grid">
          {removedFriends.length === 0 ? (
            <p className="empty-state">No removed मित्र right now.</p>
          ) : (
            removedFriends.map((friend) => (
              <article className="friend-card" key={friend._id}>
                <div className="friend-card-top">
                  <div>
                    <p className="friend-label">{friend.friendLabel}</p>
                    <span className="friend-meta">
                      Last seen in {friend.room?.name || "a room"}.
                    </span>
                  </div>
                  <span className="pill">Removed</span>
                </div>

                <button
                  className="primary-button"
                  onClick={() => resendFriendRequest(friend._id)}
                >
                  Send Again
                </button>
                <button
                  className="ghost-button"
                  onClick={() => deleteRemovedFriend(friend._id)}
                >
                  Delete
                </button>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Chat</p>
            <h2>Open the chat workspace</h2>
          </div>
        </div>

        <div className="friend-card">
          <div>
            <p className="friend-label">Go to chat</p>
            <span className="friend-meta">
              
            </span>
          </div>
          <button className="primary-button" onClick={() => navigate("/project")}>
            Go To Chat
          </button>
        </div>
      </section>
    </main>
  );
};

export default Home;
