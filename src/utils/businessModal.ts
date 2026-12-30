import type { ButtonProps } from '@arco-design/web-vue';
import router from '@/router';

export interface BusinessModalOptions {
  type?: 'info' | 'success' | 'warning' | 'error' | 'confirm';
  title?: string;
  content?: Parameters<typeof Modal.info>[0]['content'];
  okText?: string;
  cancelText?: string;
  hideCancel?: boolean;
  modalClass?: string;
  okButtonProps?: ButtonProps;
  cancelButtonProps?: ButtonProps;
  onOk?: () => void | Promise<void>;
  onBeforeOk?: (done: (closed: boolean) => void) => boolean | Promise<boolean | void> | void;
  onCancel?: () => void;
}

/**
 * 业务通用确认/提示弹窗（如排期上架、下架确认）；导出成功提示统一用 showExportSuccessMessage
 */
export const showBusinessModal = (options: BusinessModalOptions = {}) => {
  const modalType = options.type || 'info';
  const modalFunc = Modal[modalType] || Modal.info;

  modalFunc({
    title: options.title || '提示',
    titleAlign: 'start',
    maskClosable: false,
    closable: false,
    okText: options.okText || '前往下载中心',
    cancelText: options.cancelText || '关闭',
    hideCancel: options.hideCancel ?? false,
    alignCenter: false,
    width: 500,
    modalClass: options.modalClass || 'export-success-modal',
    content: options.content || '已提交导出任务，请在「下载中心」页面进行下载',
    okButtonProps: options.okButtonProps,
    cancelButtonProps: options.cancelButtonProps,
    onBeforeOk: options.onBeforeOk,
    onOk: () => {
      if (options.onOk) {
        options.onOk();
      } else if (!options.onBeforeOk) {
        router.push({ name: 'downloadCenter' });
      }
    },
    onCancel: () => {
      if (options.onCancel) {
        options.onCancel();
      }
    }
  });
};

/**
 * 导出成功轻提示（Message）：文案中的「下载中心」为蓝色可点击链接，点击跳转下载中心页面
 * @param taskName 导出任务名称，如「导出月账单列表」，最终文案：已提交{taskName}任务，请前往下载中心查看
 * @param onGoDownload 点击「下载中心」链接时的额外回调（如关闭所在抽屉/弹窗），在跳转前执行
 */
export const showExportSuccessMessage = (taskName: string, onGoDownload?: () => void) => {
  Message.success({
    content: () =>
      h('span', [
        `已提交${taskName}任务，请前往`,
        h(Link, {
          onClick: () => {
            onGoDownload?.();
            router.push({ name: 'downloadCenter' });
          }
        }, () => '下载中心'),
        '查看'
      ])
  });
};
