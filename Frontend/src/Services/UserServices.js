import { ApiCall } from "../Api/ApiCall";

const userAuthServices = {
  // Signup
  async signup(data) {
    const response = await ApiCall.post("/users/signup", data);
    return response.data;
  },

  // Login
  async login(data) {
    const response = await ApiCall.post("/users/login", data);
    return response.data;
  },

  // Get logged-in user
  async me() {
    const response = await ApiCall.get("/users/me");
    return response.data;
  },
};

export { userAuthServices };