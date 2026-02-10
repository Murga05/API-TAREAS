El sistema se desarrolló siguiendo los requisitos del proyecto, con el objetivo de crear una API que permita gestionar tareas de forma segura.

Primero se creó el servidor usando Node.js y Express.js, donde se definieron las rutas necesarias para registrar usuarios, iniciar sesión y manejar las tareas. Las contraseñas se protegen usando bcryptjs para evitar que se guarden en texto plano.

Para la autenticación se utilizó JSON Web Tokens (JWT). Cuando un usuario inicia sesión correctamente, el sistema genera un token que debe enviarse en las peticiones a las rutas protegidas. Si el token no se envía o es incorrecto, el acceso es denegado.

Las tareas se almacenan en un archivo JSON, y se pueden crear, consultar, actualizar y eliminar mediante las rutas CRUD. El funcionamiento del sistema se comprobó utilizando Postman, validando que solo los usuarios autenticados puedan acceder a las rutas protegidas.
