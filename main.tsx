import {createRoot} from 'react-dom/client';
import './app/globals.css';

// Keep the first HTML usable while the 3D code is downloaded. No timer pretends
// to know the download percentage; failed loads retain a visible retry action.
import('./app/rhyme-space').then(({RhymeSpace})=>{
  createRoot(document.getElementById('root')!).render(<RhymeSpace/>);
}).catch(()=>{
  const status=document.getElementById('startup-status');
  if(status)status.textContent='作品加载未完成，请检查网络后重试。';
  document.getElementById('startup-retry')?.removeAttribute('hidden');
});
