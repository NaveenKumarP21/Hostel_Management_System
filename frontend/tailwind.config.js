export default {
  content: ["./index.html","./src/**/*.{js,jsx}"],
  darkMode: 'class',
  theme: { extend: {
    colors: { brand: { 50:'#eef2ff',500:'#6366f1',600:'#4f46e5',700:'#4338ca' } },
    boxShadow: { soft: '0 10px 30px -10px rgba(0,0,0,.15)' }
  } },
  plugins: []
};
