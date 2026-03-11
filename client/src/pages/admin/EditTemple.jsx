import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../services/api";
import { useDropzone } from "react-dropzone";

function EditTemple() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  useEffect(() => {
    fetchTemple();
  }, []);

  const fetchTemple = async () => {
    try {

      const res = await API.get(`/temples/${id}`);

      setName(res.data.name);
      setLocation(res.data.location);
      setDescription(res.data.description);
      setExistingImages(res.data.images || []);

    } catch (err) {
      console.error(err);
    }
  };

  /* ---------------- Drag Drop Upload ---------------- */

  const onDrop = (acceptedFiles) => {

    const preview = acceptedFiles.map(file =>
      Object.assign(file, {
        preview: URL.createObjectURL(file)
      })
    );

    setImages(prev => [...prev, ...preview]);
  };

  const { getRootProps, getInputProps } = useDropzone({
    accept: { "image/*": [] },
    onDrop
  });

  /* ---------------- Update Temple ---------------- */

  const updateTemple = async () => {

    try {

      const formData = new FormData();

      formData.append("name", name);
      formData.append("location", location);
      formData.append("description", description);

      images.forEach(img => {
        formData.append("images", img);
      });

      await API.put(`/temples/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      alert("Temple updated successfully");

      navigate("/admin/my-temple");

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container mt-4">

      <h2>Edit Temple</h2>

      <div className="card p-4">

        <input
          className="form-control mb-2"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Temple Name"
        />

        <input
          className="form-control mb-2"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Location"
        />

        <textarea
          className="form-control mb-2"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
        />

        {/* Existing Images */}

        <h6 className="mt-3">Existing Images</h6>

        <div style={{display:"flex",gap:"10px",flexWrap:"wrap"}}>

          {existingImages.map((img,i)=>(
            <img
              key={i}
              src={`http://localhost:5000/images/${img}`}
              alt=""
              style={{
                width:"120px",
                height:"100px",
                objectFit:"cover",
                borderRadius:"8px"
              }}
            />
          ))}

        </div>

        {/* Upload New Images */}

        <div
          {...getRootProps()}
          style={{
            border:"2px dashed #ccc",
            padding:"20px",
            textAlign:"center",
            marginTop:"20px",
            borderRadius:"10px"
          }}
        >

          <input {...getInputProps()} />

          <p>Drag & Drop new temple images here</p>

        </div>

        {/* Preview */}

        <div style={{display:"flex",gap:"10px",marginTop:"10px"}}>

          {images.map((img,i)=>(
            <img
              key={i}
              src={img.preview}
              alt=""
              style={{
                width:"100px",
                height:"100px",
                objectFit:"cover"
              }}
            />
          ))}

        </div>

        <button
          className="btn btn-primary mt-3"
          onClick={updateTemple}
        >
          Update Temple
        </button>

      </div>

    </div>
  );
}

export default EditTemple;