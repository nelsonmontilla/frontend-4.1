import tinymce from "tinymce/tinymce";

if (typeof window !== "undefined" && !window.tinymce) {
  window.tinymce = tinymce;
}

export default tinymce;
