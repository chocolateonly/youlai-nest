const crypto = require('crypto');

module.exports = async (req, res) => {
  const { method, headers, body } = req;
  
  // 验证是否为 Gitee webhook
  if (method === 'POST' && headers['user-agent']?.includes('git-oschina-hook')) {
    // 验证签名（如果设置了 webhook 密码）
    const password = process.env.GITEE_WEBHOOK_PASSWORD;
    if (password) {
      const expectedSignature = 'sha256=' + crypto
        .createHmac('sha256', password)
        .update(JSON.stringify(body))
        .digest('hex');
      
      const signature = headers['x-gitee-token'];
      if (signature !== expectedSignature) {
        res.status(401).send('Unauthorized');
        return;
      }
    }
    
    // 触发 GitHub 同步
    try {
      const response = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPO}/dispatches`, {
        method: 'POST',
        headers: {
          'Authorization': `token ${process.env.GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          event_type: 'sync-from-gitee'
        })
      });
      
      if (response.ok) {
        res.status(200).send('Sync triggered successfully');
      } else {
        res.status(500).send('Failed to trigger sync');
      }
    } catch (error) {
      res.status(500).send('Error triggering sync: ' + error.message);
    }
  } else {
    res.status(400).send('Bad Request');
  }
};