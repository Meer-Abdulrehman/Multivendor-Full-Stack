import React, { useState } from "react";
import Header from "../Components/Layout/Header";
import styles from "../styles/styles";
import ProfileSidebar from "../Components/Profile/ProfileSidebar";
import ProfileContent from "../Components/Profile/ProfileContent";

function ProfilePage() {
  const [active, setActive] = useState(1);
  return (
    <div>
      <Header />
      <div className={`${styles.section} flex bg-amber-100 py-10`}>
        <div className="w-[335px] ">
          <ProfileSidebar active={active} setActive={setActive} />
        </div>
        <ProfileContent active={active} setActive={setActive} />
      </div>
    </div>
  );
}

export default ProfilePage;
