import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { AppProvider } from './context/AppContext';
import { ConversationsPage } from './pages/Conversations/ConversationsPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { DatasetManagementPage } from './pages/DatasetManagement/DatasetManagementPage';
import { DocumentIntelligencePage } from './pages/DocumentIntelligence/DocumentIntelligencePage';
import { LanguageAnalyticsPage } from './pages/LanguageAnalytics/LanguageAnalyticsPage';
import { MeetingAssistantPage } from './pages/MeetingAssistant/MeetingAssistantPage';
import { ModelTrainingPage } from './pages/ModelTraining/ModelTrainingPage';
import { ReportsPage } from './pages/Reports/ReportsPage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { TaskAutomationPage } from './pages/TaskAutomation/TaskAutomationPage';
import { VoiceAssistantPage } from './pages/VoiceAssistant/VoiceAssistantPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <MainLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/voice-assistant" element={<VoiceAssistantPage />} />
            <Route path="/conversations" element={<ConversationsPage />} />
            <Route path="/tasks" element={<TaskAutomationPage />} />
            <Route path="/meetings" element={<MeetingAssistantPage />} />
            <Route path="/documents" element={<DocumentIntelligencePage />} />
            <Route path="/datasets" element={<DatasetManagementPage />} />
            <Route path="/language-analytics" element={<LanguageAnalyticsPage />} />
            <Route path="/model-training" element={<ModelTrainingPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MainLayout>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
