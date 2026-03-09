function login(req, res) {
  res.status(501).json({
    success: false,
    message: "Autenticação ainda não implementada"
  });
}

module.exports = {
  login
};