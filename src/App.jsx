
import { useState } from 'react';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [uploader, setUploader] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [message, setMessage] = useState('');

  // Common metadata for a well-designed data lake:
  // uploader, upload date, description, tags, file type, original filename

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage('Please select a file.');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('uploader', uploader);
    formData.append('description', description);
    formData.append('tags', tags);
    formData.append('uploadDate', new Date().toISOString());

    try {
      const res = await fetch('http://localhost:5000/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      setMessage(data.message || 'Upload successful!');
    } catch (err) {
      setMessage('Upload failed.');
    }
  };

  return (
    <div className="container">
      <h1>Data Lake File Upload</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>File (Excel or CSV): </label>
          <input type="file" accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" onChange={e => setFile(e.target.files[0])} required />
        </div>
        <div>
          <label>Uploader Name: </label>
          <input type="text" value={uploader} onChange={e => setUploader(e.target.value)} required />
        </div>
        <div>
          <label>Description: </label>
          <input type="text" value={description} onChange={e => setDescription(e.target.value)} />
        </div>
        <div>
          <label>Tags (comma separated): </label>
          <input type="text" value={tags} onChange={e => setTags(e.target.value)} />
        </div>
        <button type="submit">Upload</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}

export default App;
