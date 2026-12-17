/** Config de Tailwind (v3) — mismos colores/fuente que usaba el CDN.
 *  Regenerar CSS tras cambiar clases en los HTML:
 *    npx tailwindcss@3 -c tools/tailwind/tailwind.config.js -i tools/tailwind/input.css -o tailwind.css --minify
 */
module.exports = {
  content: ['./*.html', './*.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      colors: {
        teal: { 50:'#f0fafa', 100:'#d8f2f0', 200:'#b4e5e1', 300:'#87d0ca', 400:'#77beb8', 500:'#5aa8a1', 600:'#44908a' },
        navy: '#1a3a5c',
        ink:  '#1a202c',
        soft: '#f7f9fc',
      },
    },
  },
};
