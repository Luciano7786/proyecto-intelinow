import React from 'react';

class ManejadorErrores extends React.Component {
  constructor(props) {
    super(props);
    this.state = { tieneError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { tieneError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error capturado por el ManejadorErrores:", error, errorInfo);
  }

  render() {
    if (this.state.tieneError) {
      return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            padding: '2rem',
            textAlign: 'center',
            backgroundColor: '#f8fafc',
            color: '#1e293b'
        }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>¡Ups! Algo salió mal. 😵</h1>
          <p style={{ marginBottom: '2rem', color: '#64748b' }}>
            No te preocupes, tus datos están seguros. Por favor, recarga la página.
          </p>
          <button 
            onClick={() => window.location.reload()}
            style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#4f46e5',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: 'pointer'
            }}
          >
            Recargar Página
          </button>
        </div>
      );
    }

    return this.props.children; 
  }
}

export default ManejadorErrores;
