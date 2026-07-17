import MainLayout from '../../components/layout/MainLayout';
import Sidebar from '../../components/layout/Sidebar';
import ChatArea from '../../components/chat/ChatArea';

export default function Home() {
  return (
    <MainLayout>
      <Sidebar />
      <ChatArea />
    </MainLayout>
  );
}
