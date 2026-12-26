import './App.css';
import { SettlementAddForm } from './components/SettlementAddForm';
import { SettlementList } from './components/SettlementList';

function App() {

  return (
    <>
      <center><h1>Fallout 4 Settlement Job Manager (with Sim Settlement 2)</h1></center>
      {/* Add Settler Form */}
      <SettlementAddForm />

      {/* Settlements & Settlers List */}
      <SettlementList />
    </>
  );
}

export default App;
