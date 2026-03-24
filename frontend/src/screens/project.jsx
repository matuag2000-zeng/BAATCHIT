import React,{useState,useEffect,useContext} from 'react'
import { useNavigate , useLocation} from 'react-router-dom'
import axios from '../config/axios.js';
import { initializeSocket , receiveMessage, sendMessage} from '../config/socket.js';
import {UserContext} from '../context/user.context.jsx'
import Markdown from 'markdown-to-jsx'
const messageBox = React.createRef()



const Project = () => {
  const location = useLocation();

  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [project, setProject] = useState(location.state?.project || null);
  const [message, setMessage] = useState('')
  const { user }= useContext(UserContext)


  const [users, setUsers] = useState([]);
  const [ messages, setMessages ] = useState([])
  const [ fileTree, setFileTree ] = useState({})
  const [ currentFile, setCurrentFile ] = useState(null)
  const [ openFiles, setOpenFiles ] = useState([])

 // const { projects } = location.state || {};

 // console.log("Project:", projects);


  const WriteAiMessage = (message) => {
  let text = message;

  try {
    const parsed = JSON.parse(message);
    text = parsed.text || message;
  } catch (err) {
    // message plain text hai, ignore
  }

  return (
    <div className="overflow-auto bg-slate-800 p-4 rounded-lg text-white">
      <Markdown>{text}</Markdown>
    </div>
  );
};


  useEffect(() => {
      // if (!project?._id) return;
       //console.log("Selected User ID:", selectedUserId);
      initializeSocket(project._id);
      
      receiveMessage('project-message', data => {
  let parsedMessage = null;

  try {
    parsedMessage = JSON.parse(data.message);
  } catch (err) {}

  // ✅ AI ne files bheji
  if (parsedMessage?.fileTree) {

    // 🔥 MERGE fileTree (MOST IMPORTANT)
    setFileTree(prev => ({
      ...prev,
      ...parsedMessage.fileTree
    }));

    // optional: text chat me dikhao
    if (parsedMessage.text) {
      setMessages(prev => [
        ...prev,
        {
          sender: { _id: "ai", email: "AI" },
          message: parsedMessage.text
        }
      ]);
    }

    return;
  }

  // normal chat
  setMessages(prev => [...prev, data]);
});


      axios.get(`/project/get-project/${project._id}`).then(req=>{
        //console.log(req.data.project);
        setProject(req.data.project);
      }).catch(err=>{})

        axios.get('/users/all')
        .then(res => {
            setUsers(res.data.users || res.data);
        })
        .catch(err => {
            console.error('There was an error fetching the users!', err);
        });
    },[]);

  const send = ()=>{
sendMessage('project-message',{
  message,
  sender: user
  
})

 setMessages(prevMessages => [ ...prevMessages, { sender: user, message } ]) // Update messages state
  setMessage("")
}

useEffect(() => {
  scrollToBottom();
}, [messages]);

   

    function addCollaborator() {
  if (!project?._id || !selectedUserId) return;

  axios.put('/project/add-user', {
    projectId: project._id,
    users: [selectedUserId],
  })
  .then(res => {
    console.log('Collaborator added:', res.data);
    setIsUserModalOpen(false);
    setSelectedUserId(null);
  })
  .catch(err => {
    console.error(err.response?.data || err);
  });
}

function scrollToBottom() {
  if (messageBox.current) {
    messageBox.current.scrollTop =
      messageBox.current.scrollHeight;
  }
}

    return (
    <main className="h-screen w-screen flex">
    <section className="relative flex flex-col h-screen w-full max-w-md ">

      
   <header className=" sticky bottom-0 left-0 flex justify-between items-center p-2 px-4
                   bg-slate-900 text-white
                   absolute top-0 w-full z-10
                   rounded-b-xl shadow-sm
                   rainbow-border">


        <button
          onClick={() => setIsUserModalOpen(true)}
          className="flex gap-2 items-center rounded-full shadow-sm border p-2 hover:bg-white hover:text-black transition-colors duration-200"
        >
          <i className="ri-add-line " />
          <span>Add Collaborator</span>
        </button>

        <button
          onClick={() => setIsSidePanelOpen(prev => !prev)}
          className="p-1 rounded-full border  border-transparent hover:bg-white hover:text-black transition-colors duration-200"
        >
          <i className="ri-group-fill" />
        </button>
      </header>

      <div className="flex flex-col flex-grow relative">
            <div
                ref={messageBox}
                 className="flex-1 flex flex-col gap-2 p-2
                   overflow-y-auto overflow-x-hidden bg-slate-900
                    pt-5 pb-20 no-scrollbar"
              >

          {messages.map((msg, index) => {
            const isAI = msg.sender?._id === "ai";
            const isMe = msg.sender?._id === user?._id;

            return (
              <div
                key={msg._id || index}
                className={`message p-2 rounded-md bg-slate-750 text-white border border-slate-600 w-fit
                  ${isMe && "ml-auto bg-slate-750 border-slate-600"}
                  ${isAI ? "max-w-[24rem]" : "max-w-[13rem]"}
                  
                  `}
              >
                <small className="text-xs bg-slate-900 opacity-60">
                  {msg.sender?.email || "AI"}
                </small>

                <div className="text-sm mt-1">
                  {isAI ? (
                    <div className="bg-slate-700 border border-slate-400 text-white p-2 rounded-sm overflow-auto">
                      {WriteAiMessage(msg.message)}
                    </div>
                  ) : (
                    <p>{msg.message}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* INPUT */}
        <div className="sticky bottom-0 left-0  w-full flex border border-slate-700 gap-2 p-2 px-4 bg-slate-900">
          <input
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Type a message"
            className="flex-grow p-2 px-4 bg-gray-800 text-white rounded-md outline-none"
          />

          <button
            onClick={send}
            disabled={!user || !message.trim()}
            className="px-5 bg-white text-black disabled:opacity-50"
          >
            <i className="ri-send-plane-fill" />
          </button>
        </div>
      </div>

      {/* SIDE PANEL */}
      <div
        className={`absolute top-0 left-0 w-full h-full bg-slate-50 z-40 transition-transform
        ${isSidePanelOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <header className="p-2 px-4 bg-slate-900 text-white flex justify-between items-center">
          <h1 className="font-semibold text-lg">Collaborators</h1>
          <button onClick={() => setIsSidePanelOpen(false)}>
            <i className="ri-close-fill" />
          </button>
        </header>

        <div className="flex flex-col gap-2 p-2">
          {project?.users?.map(u => (
            <div
              key={u._id}
              className="flex items-center gap-2 p-2 hover:bg-slate-200 cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-white">
                <i className="ri-user-fill" />
              </div>
              <span className="font-medium">{u.email}</span>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className='right bg-red-50 flex flex-grow h-full'>
      <div className="explorer h-full max-w-64 min-w-52  bg-slate-200">
        <div className="file-tree w-full">
          {
            Object.keys(fileTree).map((file) => (
              <button key={file} onClick={()=> {
                setCurrentFile(file)
                setOpenFiles(prev => prev.includes(file) ? prev : [...prev, file])
              }} className="tree-element cursor-pointer p-2 px-4 flex items-center gap-2 bg-slate-900 text-white hover:bg-white hover:text-black rounded-full border border-green-500 w-full">
            <p
            className=' font-semibold text-lg'
            >{file}</p>
          </button>)
            )
          }
        </div>
      </div>
      {currentFile && (
      <div className="code-editor flex flex-grow flex-col h-full">
        <div className="top flex">
         {
          openFiles.map((file) => (
            <button
              key={file}
              onClick={() => setCurrentFile(file)}
              className={`p-2 px-4 border-b-2 ${currentFile === file ? "border-green-500" : "border-transparent"} hover:border-green-500 transition-colors duration-200`}
            >
              {file}
            </button>
          )
         )}
        </div>
        <div className="bottom">
          {
            fileTree[currentFile] && (
              <textarea
                value={fileTree[currentFile].content}
                onChange={e => setFileTree(prev => ({
                  ...prev,
                  [currentFile]: {
                    content: e.target.value
                  }
                }))}
                className="w-full h-full bg-slate-900 text-white p-4 rounded-md outline-none font-mono"
              />
            )
          }
        </div>
      </div>
    )}
    </section>

    {/* USER MODAL */}
    {isUserModalOpen && (
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
        <div className="bg-white w-full max-w-sm rounded-lg p-4 shadow-lg relative">
          <header className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-semibold">Select User</h2>
            <button onClick={() => setIsUserModalOpen(false)}>
              <i className="ri-close-fill text-xl" />
            </button>
          </header>

          <div className="flex flex-col gap-2 max-h-72 overflow-auto mb-14">
            {users.map(u => (
              <div
                key={u._id}
                onClick={() =>
                  setSelectedUserId(prev => (prev === u._id ? null : u._id))
                }
                className={`p-2 rounded-md cursor-pointer flex gap-2 items-center
                ${selectedUserId === u._id ? "bg-blue-100" : "hover:bg-slate-200"}`}
              >
                <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center text-white">
                  <i className="ri-user-fill" />
                </div>
                <span>{u.email}</span>
              </div>
            ))}
          </div>

          <button
            onClick={addCollaborator}
            disabled={!selectedUserId}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-md disabled:opacity-50"
          >
            Add Collaborator
          </button>
        </div>
      </div>
    )}
  </main>
  )
}

export default Project
