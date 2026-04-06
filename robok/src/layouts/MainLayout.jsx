import Navbar from "../components/Navbar";

const MainLayout = ({ children, user, onLogout }) => {
  return (
    <>
      <Navbar user={user} onLogout={onLogout} />
      <main>{children}</main>
    </>
  );
};

export default MainLayout;
