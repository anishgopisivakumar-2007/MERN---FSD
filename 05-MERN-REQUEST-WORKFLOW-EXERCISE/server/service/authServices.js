const User = require("../model/userSchema");
exports.register = async (data) => {
  const email = data.email.toLowerCase().trim();
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw Object.assign(new Error("Email already exists"), {
      status: 409
    });
  }
  return User.create({
    name: data.name,
    email,
    password: data.password,
    age: data.age,
    role: "USER"
  });
};
exports.login = async (email, password) => {
  const user = await User.findOne({
    email: email.toLowerCase().trim()
  });
  if (!user) {
    throw Object.assign(new Error("Invalid email or password"), {
      status: 401
    });
  }
  const passwordMatches = await user.comparePassword(password);
  if (!passwordMatches) {
    throw Object.assign(new Error("Invalid email or password"), {
      status: 401
    });
  }
  return user;
};