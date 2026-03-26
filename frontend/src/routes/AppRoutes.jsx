import { BrowserRouter, Route, Routes } from "react-router-dom";
import UserAuth from "../auth/UserAuth.jsx";
import Home from "../screens/home.jsx";
import Landing from "../screens/landing.jsx";
import Login from "../screens/login.jsx";
import Project from "../screens/project.jsx";
import Register from "../screens/register.jsx";
import FriendChat from "../screens/friend-chat.jsx";
import Room from "../screens/room.jsx";

const AppRoutes = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/home"
        element={
          <UserAuth>
            <Home />
          </UserAuth>
        }
      />
      <Route
        path="/rooms/:roomId"
        element={
          <UserAuth>
            <Room />
          </UserAuth>
        }
      />
      <Route
        path="/project"
        element={
          <UserAuth>
            <Project />
          </UserAuth>
        }
      />
      <Route
        path="/friends/:friendshipId/chat"
        element={
          <UserAuth>
            <FriendChat />
          </UserAuth>
        }
      />
    </Routes>
  </BrowserRouter>
);

export default AppRoutes;
