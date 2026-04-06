import Swal from 'sweetalert2'

export const swal = {
  success: (title: string, text?: string) => {
    return Swal.fire({
      title,
      text,
      icon: 'success',
      confirmButtonColor: '#457057',
      background: '#ffffff',
      color: '#1e293b',
    })
  },
  
  error: (title: string, text?: string) => {
    return Swal.fire({
      title,
      text,
      icon: 'error',
      confirmButtonColor: '#457057',
      background: '#ffffff',
      color: '#1e293b',
    })
  },
  
  warning: (title: string, text?: string) => {
    return Swal.fire({
      title,
      text,
      icon: 'warning',
      confirmButtonColor: '#457057',
      background: '#ffffff',
      color: '#1e293b',
    })
  },
  
  confirm: async (title: string, text?: string): Promise<boolean> => {
    const result = await Swal.fire({
      title,
      text,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#457057',
      cancelButtonColor: '#94a3b8',
      background: '#ffffff',
      color: '#1e293b',
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel',
    })
    return result.isConfirmed
  },
  
  loading: (title: string) => {
    return Swal.fire({
      title,
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading()
      },
      background: '#ffffff',
      color: '#1e293b',
    })
  }
}
