import './App.css';
import { SettlementAddForm } from './components/SettlementAddForm';
import { SettlementList } from './components/SettlementList';

function App() {

  return (
    <>
      {/* Add Settler Form */}
      <SettlementAddForm />

      {/* Settlements & Settlers List */}
      <SettlementList />
    </>
  );
}

export default App;
