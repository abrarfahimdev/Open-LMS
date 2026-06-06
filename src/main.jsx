import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import Home from './pages/Home.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PlayerLayout from './layouts/PlayerLayout.jsx';
import LessonView from './pages/LessonView.jsx';
import InstructorDashboard from './pages/InstructorDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AddStudent from './pages/AddStudent.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import Courses from './pages/Courses.jsx';
import AddCourse from './pages/AddCourse.jsx';
import StudentList from './pages/StudentList.jsx';
import CourseDetail from './pages/CoursesDetails.jsx';



const router = createBrowserRouter([
  {
    path:'/',
    element:<Home/>
  },
  {
    path: "/login",
    element: <Login/>,
  }, {
    path: "/register",
    element: <Register/>,
  },
  {
    path:'/instructor',
    element:<InstructorDashboard></InstructorDashboard>
  },
  {
 path:'/dashboard',
    element:<Dashboard/>
  }
  ,
  {
    path: "/admin",
    element: <AdminLayout />, // Layout wrapper acts as parent
    children: [
      {
        path: "", // This matches exactly "/admin"
        element: <AdminDashboard />,
      },{
   path:"/admin/add-student" ,
   element:<AddStudent/>
   
   },{

    path:'/admin/student-list',
    element:<StudentList/>
   },

   
   {
    path:'/admin/courses',
    element:<Courses/>
   },{
    path:'/admin/courses/add-course',
    element:<AddCourse/>
   },
 {
  path: '/admin/courses/:courseId',
  element: <CourseDetail />
}
  ]},
   
  // {
  //   element: <ProtectedRoute allowedRoles={['student', 'admin']} />,
  //   children: [
  //     { 
  //       path: "/dashboard", 
  //       element: <Dashboard /> // Mounted smoothly here
  //     },{
  //       path: "/watch/:courseId",
  //       element: <PlayerLayout />, // Wraps split viewport environment
  //       children: [
  //         { path: "lesson/:lessonId", element: <LessonView /> 

  //         } 
  //         // Loads video viewport inside output container
  //       ]
  //     }
  //   ],
  // },
// Secure Instructor Domain
  // {
  //   element: <ProtectedRoute allowedRoles={['instructor', 'admin']} />,
  //   children: [
  //     { 
  //       path: "/instructor", 
  //       element: <InstructorDashboard/> 
  //     },
  //   ],
  // },

]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
   <AuthProvider>
      <RouterProvider router={router} />,

   </AuthProvider>
  </StrictMode>,
)
