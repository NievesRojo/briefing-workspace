module.exports = {
  apps: [
    {
      name:        "briefing-api",
      script:      "./server/index.js",
      cwd:         __dirname,
      watch:       false,
      instances:   1,
      autorestart: true,
      max_memory_restart: "200M",
      env: {
        NODE_ENV: "production",
        PORT:     3001,
      },
    },
  ],
};
