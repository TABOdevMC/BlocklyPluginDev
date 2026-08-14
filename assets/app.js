// Simple in-browser datapack function editor
// Browser-only MVP: create/edit .mcfunction files in memory and export as a zip datapack

const fileListEl = document.getElementById('fileList');
const newFileBtn = document.getElementById('newFile');
const deleteFileBtn = document.getElementById('deleteFile');
const saveFileBtn = document.getElementById('saveFile');
const downloadBtn = document.getElementById('downloadDatapack');
const codeEditor = document.getElementById('codeEditor');
const filePathInput = document.getElementById('filePath');
const namespaceInput = document.getElementById('namespace');
const packFormatInput = document.getElementById('packFormat');

let files = []; // {path, content}
let selectedIndex = -1;

function renderFileList(){
  fileListEl.innerHTML = '';
  files.forEach((f, i) => {
    const li = document.createElement('li');
    li.textContent = f.path;
    li.dataset.index = i;
    if(i === selectedIndex) li.classList.add('active');
    li.addEventListener('click', ()=>{
      selectFile(i);
    });
    fileListEl.appendChild(li);
  });
}

function selectFile(i){
  selectedIndex = i;
  filePathInput.value = files[i].path;
  codeEditor.value = files[i].content;
  deleteFileBtn.disabled = false;
  renderFileList();
}

function newFile(){
  const name = prompt('New function path (relative to data/<namespace>/functions/, e.g. example.mcfunction):','example.mcfunction');
  if(!name) return;
  const path = name.replace(/^\/+/, '');
  files.push({path, content: '# new function\n'});
  selectFile(files.length-1);
}

function deleteFile(){
  if(selectedIndex < 0) return;
  if(!confirm('Delete ' + files[selectedIndex].path + '?')) return;
  files.splice(selectedIndex,1);
  selectedIndex = files.length ? Math.max(0, selectedIndex-1) : -1;
  if(selectedIndex >= 0) selectFile(selectedIndex);
  else { filePathInput.value=''; codeEditor.value=''; deleteFileBtn.disabled = true; renderFileList(); }
}

function saveFile(){
  const path = filePathInput.value.trim();
  if(!path){ alert('Enter a file path'); return; }
  const content = codeEditor.value;
  if(selectedIndex >= 0){
    files[selectedIndex] = {path, content};
  } else {
    files.push({path, content});
    selectedIndex = files.length - 1;
  }
  renderFileList();
  alert('Saved.');
}

function downloadDatapack(){
  if(!files.length){ alert('Add at least one function before downloading.'); return; }
  const ns = namespaceInput.value.trim() || 'my_namespace';
  const packFormat = parseInt(packFormatInput.value,10) || 1;
  const zip = new JSZip();
  const packMeta = {pack:{pack_format: packFormat, description: `Datapack from BlocklyPluginDev editor (${ns})`}};
  zip.file('pack.mcmeta', JSON.stringify(packMeta, null, 2));

  // Add function files under data/<ns>/functions/<path>
  files.forEach(f => {
    const cleanPath = f.path.replace(/^\/+/, '');
    const dest = `data/${ns}/functions/${cleanPath}`;
    zip.file(dest, f.content);
  });

  zip.generateAsync({type:'blob'}).then(content => {
    const name = `datapack-${ns}.zip`;
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}

// snippets
document.querySelectorAll('.snippet').forEach(btn => {
  btn.addEventListener('click', ()=>{
    const txt = btn.textContent;
    const pos = codeEditor.selectionStart || codeEditor.value.length;
    const before = codeEditor.value.slice(0,pos);
    const after = codeEditor.value.slice(pos);
    codeEditor.value = before + txt + '\n' + after;
  });
});

newFileBtn.addEventListener('click', newFile);
deleteFileBtn.addEventListener('click', deleteFile);
saveFileBtn.addEventListener('click', saveFile);
downloadBtn.addEventListener('click', downloadDatapack);

// keyboard shortcuts: Ctrl/Cmd+S to save
window.addEventListener('keydown', (e)=>{
  if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='s'){
    e.preventDefault();
    saveFile();
  }
});

// initial sample
files.push({path:'example.mcfunction', content:'# Example function\n/say Hello from example\n'});
selectFile(0);

// Optional: persist in localStorage
window.addEventListener('beforeunload', ()=>{
  try{ localStorage.setItem('datapack_editor_files', JSON.stringify(files)); localStorage.setItem('datapack_editor_namespace', namespaceInput.value); localStorage.setItem('datapack_editor_packformat', packFormatInput.value);}catch(e){}
});

// load from storage
(function(){
  try{
    const saved = JSON.parse(localStorage.getItem('datapack_editor_files')||'null');
    if(saved && Array.isArray(saved) && saved.length){ files = saved; selectFile(0); }
    const ns = localStorage.getItem('datapack_editor_namespace'); if(ns) namespaceInput.value = ns;
    const pf = localStorage.getItem('datapack_editor_packformat'); if(pf) packFormatInput.value = pf;
    renderFileList();
  }catch(e){ console.warn('Could not restore storage', e); }
})();
