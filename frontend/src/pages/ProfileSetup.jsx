import ProfileForm from "../components/profile/ProfileForm";
import Layout from "../components/common/Layout";

const ProfileSetup = () => {
  return (
    <Layout>
      <div className="max-w-lg mx-auto">
        <ProfileForm />
      </div>
    </Layout>
  );
};

export default ProfileSetup;