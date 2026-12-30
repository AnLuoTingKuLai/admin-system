interface LockState {
  /** 是否处于锁屏状态 */
  isLocked: boolean;
  /** 锁屏解锁密码（若未设置，则默认允许直接解锁或使用默认口令） */
  lockPassword?: string;
}

const useLockStore = defineStore('pinia-lock', {
  persist: true,
  state: (): LockState => ({
    isLocked: false,
    lockPassword: ''
  }),

  actions: {
    /**
     * 锁定屏幕
     * @param password 自定义临时解锁密码（如 4 位数字），可选
     */
    lock (password?: string) {
      this.isLocked = true;
      if (password) {
        this.lockPassword = password;
      }
    },

    /**
     * 验证并解锁屏幕
     * @param inputPassword 用户输入的密码
     * @returns 是否解锁成功
     */
    unlock (inputPassword: string): boolean {
      // 未设置单独锁屏密码时，空输入或任意输入均可解锁；设置了则需校验
      if (!this.lockPassword || this.lockPassword === inputPassword) {
        this.isLocked = false;
        this.lockPassword = '';
        return true;
      }
      return false;
    },

    /**
     * 清理锁屏状态
     */
    resetLock () {
      this.isLocked = false;
      this.lockPassword = '';
    }
  }
});

export default useLockStore;
