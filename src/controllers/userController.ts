import { User } from "../models/userModel.js";
import type { Request, Response, NextFunction } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";

const filterObj = <T extends Record<string, unknown>, K extends keyof T>(
  obj: T,
  ...allowedFields: K[]
): Pick<T, K> => {
  const newObj = {} as Pick<T, K>;

  allowedFields.forEach((field) => {
    if (field in obj) newObj[field] = obj[field];
  });

  return newObj;
};

export const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const users = await User.find();

  res.status(200).json({
    status: "success",
    results: users.length,
    data: {
      users,
    },
  });
});

export const updateMe = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    // 1) Create error if user POSTs password data
    if (req.body.password || req.body.passwordConfirm) {
      return next(
        new AppError(
          "This route is not for password updates. Please use /updateMyPassword",
          400,
        ),
      );
    }

    // 2) Update user document

    // Filtered out unwanted field names that are not allowed to be updated
    const filteredBody = filterObj(req.body, "name", "email");

    const updatedUser = await User.findByIdAndUpdate(
      req.user?.id,
      filteredBody,
      {
        new: true,
        runValidators: true,
      },
    );

    res.status(200).json({
      status: "success",
      data: {
        user: updatedUser,
      },
    });
  },
);

export const deleteMe = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    await User.findByIdAndUpdate(req.user?.id, { active: false })

    res.status(204).json({
      status: 'success',
      data: null
    })
  },
);

export const updateUser = (req: Request, res: Response) => {};

export const createUser = (req: Request, res: Response) => {};

export const getUser = (req: Request, res: Response) => {};

export const deleteUser = (req: Request, res: Response) => {};
