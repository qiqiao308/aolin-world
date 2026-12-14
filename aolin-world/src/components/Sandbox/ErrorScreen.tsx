import { Icon } from '../ui/Icon';

interface ErrorScreenProps {
  onRetry: () => void;
}

export function ErrorScreen({ onRetry }: ErrorScreenProps) {
  return (
    <div className="error-screen" role="alert">
      <span className="error-screen__icon">
        <Icon name="cloud-off" size={20} strokeWidth={1.5} />
      </span>
      <p className="error-screen__title">小小世界加载失败</p>
      <p className="error-screen__desc">
        宿主 SDK 未在 3 秒内返回能力配置，可能是网络抖动或接口限流。
      </p>
      <p className="error-screen__code">HOST_SDK_TIMEOUT · 503</p>
      <button type="button" className="error-screen__retry" onClick={onRetry}>
        重新加载
      </button>
    </div>
  );
}
