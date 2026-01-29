import { Toolbar } from './components/Toolbar';
import { PDFViewer } from './components/PDFViewer';
import { WatermarkOverlay } from './components/WatermarkOverlay';
import { ControlPanel } from './components/ControlPanel';
import { PageSelector } from './components/PageSelector';
import './App.css';

function App() {
  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Toolbar />

      <div className="flex-1 flex overflow-hidden">
        <PDFViewer>
          <WatermarkOverlay />
        </PDFViewer>
        <ControlPanel />
      </div>

      <PageSelector />
    </div>
  );
}

export default App;
