/**
 * 数据追踪工具
 *
 * 追踪接口是第三方服务，可能因 CORS / 网络 / 服务端问题失败。
 * 追踪属于「尽力而为」的功能，绝不能影响用户的主流程或污染控制台，
 * 因此这里统一用 no-cors 之外的静默方式发送，并吞掉所有错误。
 */

/**
 * 静默发送追踪事件
 * @param {string} url 追踪接口地址
 * @param {object} payload 事件负载
 */
export function sendTrackingEvent(url, payload) {
  if (!url) return

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 5000)

    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
      keepalive: true
    })
      .then(() => clearTimeout(timer))
      // 失败时不做任何事：既不抛错也不打印日志
      .catch(() => clearTimeout(timer))
  } catch (error) {
    // 同步异常同样静默处理
  }
}
