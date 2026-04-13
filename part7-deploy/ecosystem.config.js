// PM2 생태계 설정 파일
// 사용법: pm2 start ecosystem.config.js

module.exports = {
  apps: [
    {
      name: 'blog-api',
      script: '../part6-blog-api/app.js',
      instances: 1,          // CPU 코어 수만큼 늘리려면 'max'
      exec_mode: 'fork',     // 다중 인스턴스라면 'cluster'
      watch: false,          // 운영 환경에서는 false
      env: {
        NODE_ENV: 'development',
        PORT: 3002,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3002,
      },
      error_file: './logs/err.log',
      out_file:   './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      max_restarts: 10,       // 최대 재시작 횟수
      restart_delay: 3000,    // 재시작 전 대기 시간 (ms)
    },
  ],
};
