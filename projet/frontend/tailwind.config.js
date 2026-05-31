const flowbite = require("flowbite-react/tailwind");
/** @type {import("tailwindcss").Config} */
export default {
  content: [
    "./index.html", 
    "./src/**/*.{js,ts,jsx,tsx}",
    flowbite.content(),
  ],
  theme: {
    extend: {
      gridTemplateColumns: {
        "3fr-1fr": "3fr 1fr"
      }
    }
  },
  plugins: [
    flowbite.plugin(),
  ]
};
