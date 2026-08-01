import ResumeUpload from "../components/resume/ResumeUpload";
import Layout from "../components/common/Layout";

const ResumeUploadPage = () => {
  return (
    <Layout>
      <div className="max-w-lg mx-auto">
        <ResumeUpload />
      </div>
    </Layout>
  );
};

export default ResumeUploadPage;