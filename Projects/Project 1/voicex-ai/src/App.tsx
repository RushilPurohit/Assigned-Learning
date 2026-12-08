import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { AppProvider } from './context/AppContext';
import { AIDataHubPage } from './pages/AIDataHub/AIDataHubPage';
import { ConversationsPage } from './pages/Conversations/ConversationsPage';
import { EmployeeProfilePage } from './pages/Employees/EmployeeProfilePage';
import { EmployeesPage } from './pages/Employees/EmployeesPage';
import { MeetingsAndDocsPage } from './pages/MeetingsAndDocs/MeetingsAndDocsPage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { TaskAutomationPage } from './pages/TaskAutomation/TaskAutomationPage';
import { VoiceAssistantPage } from './pages/VoiceAssistant/VoiceAssistantPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <MainLayout>
          <Routes>
            <Route path="/" element={<VoiceAssistantPage />} />
            <Route path="/voice-assistant" element={<VoiceAssistantPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/employees/:id" element={<EmployeeProfilePage />} />
            <Route path="/tasks" element={<TaskAutomationPage />} />
            <Route path="/conversations" element={<ConversationsPage />} />
            <Route path="/meetings" element={<MeetingsAndDocsPage initialTab="scheduled" />} />
            <Route path="/documents" element={<MeetingsAndDocsPage initialTab="documents" />} />
            <Route path="/datasets" element={<AIDataHubPage initialTab="datasets" />} />
            <Route path="/dashboard" element={<AIDataHubPage initialTab="overview" />} />
            <Route path="/language-analytics" element={<AIDataHubPage initialTab="analytics" />} />
            <Route path="/model-training" element={<AIDataHubPage initialTab="training" />} />
            <Route path="/reports" element={<AIDataHubPage initialTab="reports" />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MainLayout>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
