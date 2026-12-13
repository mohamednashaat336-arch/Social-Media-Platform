import './palette.css';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import 'bootstrap/dist/css/bootstrap.min.css';
import './base.css';
import { store } from './store';
import { applyTheme, getTheme } from './theme';
import App from './App';

applyTheme(getTheme());

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <App />
  </Provider>,
);
